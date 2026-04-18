import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { db } from '@/lib/db'
import { handleWebhook, getPlanFromPriceId } from '@/lib/stripe'
import type Stripe from 'stripe'
import type { SubscriptionStatus } from '@prisma/client'

// ============================================================
// Stripe Webhook Handler
// POST /api/billing/webhook
// ============================================================

export async function POST(req: NextRequest) {
  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get('stripe-signature')

  if (!signature) {
    console.error('[WEBHOOK] Missing stripe-signature header')
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = handleWebhook(body, signature)
  } catch (err) {
    console.error('[WEBHOOK] Signature verification failed:', err)
    return NextResponse.json({ error: 'Webhook signature invalid' }, { status: 400 })
  }

  console.log(`[WEBHOOK] Processing event: ${event.type} (${event.id})`)

  try {
    switch (event.type) {
      // --------------------------------------------------------
      // Checkout completed → subscription created
      // --------------------------------------------------------
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.mode !== 'subscription') break

        const organizationId =
          session.metadata?.organizationId ??
          (session.subscription_data?.metadata as Record<string, string> | undefined)?.organizationId

        if (!organizationId) {
          console.error('[WEBHOOK] checkout.session.completed: missing organizationId in metadata')
          break
        }

        const stripeSubscriptionId =
          typeof session.subscription === 'string'
            ? session.subscription
            : session.subscription?.id

        const stripeCustomerId =
          typeof session.customer === 'string'
            ? session.customer
            : session.customer?.id

        if (!stripeSubscriptionId || !stripeCustomerId) {
          console.error('[WEBHOOK] checkout.session.completed: missing subscription/customer IDs')
          break
        }

        // Fetch full subscription from Stripe to get plan details
        const { stripe } = await import('@/lib/stripe')
        const stripeSub = await stripe.subscriptions.retrieve(stripeSubscriptionId)
        const priceId = stripeSub.items.data[0]?.price.id
        const plan = priceId ? getPlanFromPriceId(priceId) : 'STARTER'

        const stripeStatus = mapStripeStatus(stripeSub.status)

        await db.subscription.upsert({
          where: { organizationId },
          create: {
            organizationId,
            stripeCustomerId,
            stripeSubscriptionId,
            stripePriceId: priceId,
            plan,
            status: stripeStatus,
            currentPeriodStart: new Date(stripeSub.current_period_start * 1000),
            currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
            cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
            trialEndsAt: stripeSub.trial_end ? new Date(stripeSub.trial_end * 1000) : null,
          },
          update: {
            stripeCustomerId,
            stripeSubscriptionId,
            stripePriceId: priceId,
            plan,
            status: stripeStatus,
            currentPeriodStart: new Date(stripeSub.current_period_start * 1000),
            currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
            cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
            trialEndsAt: stripeSub.trial_end ? new Date(stripeSub.trial_end * 1000) : null,
          },
        })

        console.log(`[WEBHOOK] Activated subscription for org ${organizationId}, plan: ${plan}`)
        break
      }

      // --------------------------------------------------------
      // Subscription updated (plan change, renewal, trial end, etc.)
      // --------------------------------------------------------
      case 'customer.subscription.updated': {
        const stripeSub = event.data.object as Stripe.Subscription
        const organizationId = stripeSub.metadata?.organizationId

        if (!organizationId) {
          // Try to look up by stripeSubscriptionId
          const existing = await db.subscription.findFirst({
            where: { stripeSubscriptionId: stripeSub.id },
          })
          if (!existing) {
            console.error('[WEBHOOK] customer.subscription.updated: cannot resolve org for sub', stripeSub.id)
            break
          }
        }

        const priceId = stripeSub.items.data[0]?.price.id
        const plan = priceId ? getPlanFromPriceId(priceId) : undefined
        const stripeStatus = mapStripeStatus(stripeSub.status)

        const updateData: Record<string, unknown> = {
          status: stripeStatus,
          currentPeriodStart: new Date(stripeSub.current_period_start * 1000),
          currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
          cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
          trialEndsAt: stripeSub.trial_end ? new Date(stripeSub.trial_end * 1000) : null,
        }
        if (priceId) updateData.stripePriceId = priceId
        if (plan) updateData.plan = plan

        // Update by subscription ID (most reliable)
        await db.subscription.updateMany({
          where: { stripeSubscriptionId: stripeSub.id },
          data: updateData,
        })

        // Also try org-level update if metadata present
        if (organizationId) {
          await db.subscription.updateMany({
            where: { organizationId },
            data: updateData,
          })
        }

        console.log(`[WEBHOOK] Updated subscription ${stripeSub.id}, status: ${stripeStatus}, plan: ${plan}`)
        break
      }

      // --------------------------------------------------------
      // Subscription deleted / canceled
      // --------------------------------------------------------
      case 'customer.subscription.deleted': {
        const stripeSub = event.data.object as Stripe.Subscription

        await db.subscription.updateMany({
          where: { stripeSubscriptionId: stripeSub.id },
          data: {
            plan: 'FREE',
            status: 'CANCELED',
            cancelAtPeriodEnd: false,
            stripeSubscriptionId: null,
            stripePriceId: null,
          },
        })

        console.log(`[WEBHOOK] Canceled subscription ${stripeSub.id}, downgraded to FREE`)
        break
      }

      // --------------------------------------------------------
      // Invoice events (for failed payment tracking)
      // --------------------------------------------------------
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const subId =
          typeof invoice.subscription === 'string'
            ? invoice.subscription
            : invoice.subscription?.id

        if (subId) {
          await db.subscription.updateMany({
            where: { stripeSubscriptionId: subId },
            data: { status: 'PAST_DUE' },
          })
          console.log(`[WEBHOOK] Marked subscription ${subId} as PAST_DUE`)
        }
        break
      }

      default:
        // Unhandled event — return 200 so Stripe doesn't retry
        console.log(`[WEBHOOK] Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true }, { status: 200 })
  } catch (error) {
    console.error('[WEBHOOK] Handler error:', error)
    // Return 200 to prevent Stripe from retrying for logic errors
    // Only return 500 for transient/infra errors
    return NextResponse.json(
      { error: 'Webhook handler error', received: false },
      { status: 500 }
    )
  }
}

// ============================================================
// Helpers
// ============================================================

function mapStripeStatus(stripeStatus: Stripe.Subscription.Status): SubscriptionStatus {
  switch (stripeStatus) {
    case 'active':
      return 'ACTIVE'
    case 'trialing':
      return 'TRIALING'
    case 'past_due':
      return 'PAST_DUE'
    case 'canceled':
    case 'unpaid':
      return 'CANCELED'
    case 'incomplete':
    case 'incomplete_expired':
      return 'INCOMPLETE'
    default:
      return 'INCOMPLETE'
  }
}
