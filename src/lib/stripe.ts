import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '', {
  apiVersion: '2024-06-20',
  typescript: true,
})

export const PLAN_PRICES: Record<string, string> = {
  STARTER: process.env.STRIPE_STARTER_PRICE_ID ?? '',
  PRO: process.env.STRIPE_PRO_PRICE_ID ?? '',
  ELITE: process.env.STRIPE_ELITE_PRICE_ID ?? '',
}

export const PLAN_DETAILS = {
  FREE: {
    name: 'Free',
    price: 0,
    athletes: 5,
    teams: 1,
    aiGenerations: 3,
    features: ['Up to 5 athletes', '1 team', '3 AI generations/month', 'Basic IQ tracking'],
  },
  STARTER: {
    name: 'Starter',
    price: 49,
    athletes: 25,
    teams: 3,
    aiGenerations: 25,
    features: ['Up to 25 athletes', '3 teams', '25 AI generations/month', 'Full IQ analytics', 'Coach feedback'],
  },
  PRO: {
    name: 'Pro',
    price: 149,
    athletes: 100,
    teams: 10,
    aiGenerations: 100,
    features: ['Up to 100 athletes', '10 teams', '100 AI generations/month', 'Advanced analytics', 'Priority support'],
  },
  ELITE: {
    name: 'Elite',
    price: 349,
    athletes: -1,
    teams: -1,
    aiGenerations: -1,
    features: ['Unlimited athletes', 'Unlimited teams', 'Unlimited AI', 'Custom branding', 'Dedicated support'],
  },
}

export async function createCheckoutSession(params: {
  organizationId: string
  plan: string
  customerId?: string
  successUrl: string
  cancelUrl: string
}) {
  const priceId = PLAN_PRICES[params.plan]
  if (!priceId) throw new Error(`No price ID configured for plan: ${params.plan}`)

  const session = await stripe.checkout.sessions.create({
    customer: params.customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: { organizationId: params.organizationId, plan: params.plan },
  })

  return session
}

export async function createBillingPortalSession(params: {
  customerId: string
  returnUrl: string
}) {
  const session = await stripe.billingPortal.sessions.create({
    customer: params.customerId,
    return_url: params.returnUrl,
  })

  return session
}
