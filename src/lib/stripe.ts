import Stripe from 'stripe'
import type { SubscriptionPlan } from '@prisma/client'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY environment variable is not set')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
})

// ============================================================
// Plan → Stripe Price ID mapping
// ============================================================

export const PLAN_PRICES: Record<SubscriptionPlan, string | null> = {
  FREE: null,
  STARTER: process.env.STRIPE_PRICE_STARTER ?? '',
  PRO: process.env.STRIPE_PRICE_PRO ?? '',
  ELITE: process.env.STRIPE_PRICE_ELITE ?? '',
  ENTERPRISE: process.env.STRIPE_PRICE_ENTERPRISE ?? '',
}

export const PLAN_AMOUNTS: Record<SubscriptionPlan, number> = {
  FREE: 0,
  STARTER: 4900,   // $49/mo in cents
  PRO: 14900,      // $149/mo in cents
  ELITE: 34900,    // $349/mo in cents
  ENTERPRISE: 0,   // custom
}

// ============================================================
// Customer Management
// ============================================================

/**
 * Create a Stripe customer for a new organization.
 */
export async function createCustomer(
  email: string,
  name: string,
  organizationId: string
): Promise<Stripe.Customer> {
  return stripe.customers.create({
    email,
    name,
    metadata: {
      organizationId,
    },
  })
}

// ============================================================
// Checkout
// ============================================================

/**
 * Create a Stripe Checkout Session for upgrading/subscribing.
 */
export async function createCheckoutSession(
  customerId: string,
  priceId: string,
  orgId: string,
  successUrl: string,
  cancelUrl: string
): Promise<Stripe.Checkout.Session> {
  return stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    allow_promotion_codes: true,
    subscription_data: {
      metadata: {
        organizationId: orgId,
      },
    },
    metadata: {
      organizationId: orgId,
    },
  })
}

// ============================================================
// Billing Portal
// ============================================================

/**
 * Create a Stripe Billing Portal session for managing subscriptions.
 */
export async function createBillingPortalSession(
  customerId: string,
  returnUrl: string
): Promise<Stripe.BillingPortal.Session> {
  return stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })
}

// ============================================================
// Subscription Retrieval
// ============================================================

/**
 * Retrieve a Stripe subscription by ID.
 */
export async function getSubscription(
  subscriptionId: string
): Promise<Stripe.Subscription> {
  return stripe.subscriptions.retrieve(subscriptionId, {
    expand: ['default_payment_method'],
  })
}

// ============================================================
// Webhook Handling
// ============================================================

/**
 * Verify and parse a Stripe webhook event.
 * Throws if the signature is invalid.
 */
export function handleWebhook(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    throw new Error('STRIPE_WEBHOOK_SECRET environment variable is not set')
  }
  return stripe.webhooks.constructEvent(payload, signature, webhookSecret)
}

// ============================================================
// Price → Plan mapping (reverse lookup for webhook handling)
// ============================================================

export function getPlanFromPriceId(priceId: string): SubscriptionPlan {
  for (const [plan, pid] of Object.entries(PLAN_PRICES)) {
    if (pid && pid === priceId) {
      return plan as SubscriptionPlan
    }
  }
  return 'FREE'
}
