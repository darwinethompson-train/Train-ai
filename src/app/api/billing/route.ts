import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  stripe,
  createCustomer,
  createCheckoutSession,
  createBillingPortalSession,
  PLAN_PRICES,
} from '@/lib/stripe'
import type { SubscriptionPlan } from '@prisma/client'

// ============================================================
// GET /api/billing — current subscription status
// ============================================================

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Find the org this user belongs to
    const orgMember = await db.orgMember.findFirst({
      where: { userId: session.user.id, isActive: true },
      include: {
        organization: {
          include: { subscription: true },
        },
      },
    })

    if (!orgMember) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 })
    }

    const { organization } = orgMember
    const subscription = organization.subscription

    if (!subscription) {
      return NextResponse.json({
        plan: 'FREE' as SubscriptionPlan,
        status: null,
        trialEndsAt: null,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        organizationId: organization.id,
        organizationName: organization.name,
      })
    }

    // Sync with Stripe if we have a Stripe subscription ID
    let stripeData = null
    if (subscription.stripeSubscriptionId) {
      try {
        const stripeSub = await stripe.subscriptions.retrieve(
          subscription.stripeSubscriptionId
        )
        stripeData = {
          status: stripeSub.status,
          currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
          cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
        }
      } catch {
        // Stripe fetch failed — fall back to DB values
      }
    }

    return NextResponse.json({
      plan: subscription.plan,
      status: stripeData?.status ?? subscription.status,
      trialEndsAt: subscription.trialEndsAt,
      currentPeriodEnd: stripeData?.currentPeriodEnd ?? subscription.currentPeriodEnd,
      cancelAtPeriodEnd: stripeData?.cancelAtPeriodEnd ?? subscription.cancelAtPeriodEnd,
      stripeCustomerId: subscription.stripeCustomerId,
      organizationId: organization.id,
      organizationName: organization.name,
    })
  } catch (error) {
    console.error('[BILLING_GET]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ============================================================
// POST /api/billing — checkout or portal action
// ============================================================

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { action, plan } = body as { action: 'checkout' | 'portal'; plan?: SubscriptionPlan }

    // Resolve org
    const orgMember = await db.orgMember.findFirst({
      where: { userId: session.user.id, isActive: true },
      include: {
        organization: {
          include: { subscription: true },
        },
      },
    })

    if (!orgMember) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 })
    }

    const { organization } = orgMember
    let subscription = organization.subscription

    // --------------------------------------------------------
    // Ensure the org has a Stripe customer
    // --------------------------------------------------------
    let stripeCustomerId = subscription?.stripeCustomerId ?? null

    if (!stripeCustomerId) {
      const customer = await createCustomer(
        session.user.email,
        organization.name,
        organization.id
      )
      stripeCustomerId = customer.id

      // Upsert subscription record with customer ID
      if (subscription) {
        await db.subscription.update({
          where: { organizationId: organization.id },
          data: { stripeCustomerId },
        })
      } else {
        subscription = await db.subscription.create({
          data: {
            organizationId: organization.id,
            stripeCustomerId,
            plan: 'FREE',
            status: 'TRIALING',
          },
        })
      }
    }

    // --------------------------------------------------------
    // Handle 'checkout' action
    // --------------------------------------------------------
    if (action === 'checkout') {
      if (!plan || plan === 'FREE') {
        return NextResponse.json({ error: 'Invalid plan for checkout' }, { status: 400 })
      }

      const priceId = PLAN_PRICES[plan]
      if (!priceId) {
        return NextResponse.json(
          { error: `No Stripe price configured for plan: ${plan}` },
          { status: 400 }
        )
      }

      const baseUrl = process.env.NEXTAUTH_URL ?? 'http://localhost:3000'
      const checkoutSession = await createCheckoutSession(
        stripeCustomerId,
        priceId,
        organization.id,
        `${baseUrl}/org/billing?success=true`,
        `${baseUrl}/org/billing?canceled=true`
      )

      return NextResponse.json({ url: checkoutSession.url })
    }

    // --------------------------------------------------------
    // Handle 'portal' action
    // --------------------------------------------------------
    if (action === 'portal') {
      const baseUrl = process.env.NEXTAUTH_URL ?? 'http://localhost:3000'
      const portalSession = await createBillingPortalSession(
        stripeCustomerId,
        `${baseUrl}/org/billing`
      )

      return NextResponse.json({ url: portalSession.url })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('[BILLING_POST]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
