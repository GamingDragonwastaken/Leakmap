import { auth } from "@/auth";
import {
  buildPaymentLinkCheckoutUrl,
  isPaymentLinkConfigured,
  isPlatformBillingConfigured,
} from "@/lib/billing";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { prisma } from "@leakmap/db";
import { NextResponse } from "next/server";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isPlatformBillingConfigured()) {
    return NextResponse.json({ error: "Billing not configured" }, { status: 503 });
  }

  if (isPaymentLinkConfigured()) {
    const url = buildPaymentLinkCheckoutUrl(session.user.id, session.user.email);
    return NextResponse.json({ url });
  }

  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Billing not configured" }, { status: 503 });
  }

  const priceId = process.env.STRIPE_PRICE_ID_PRO;
  if (!priceId) {
    return NextResponse.json({ error: "STRIPE_PRICE_ID_PRO missing" }, { status: 503 });
  }

  const stripe = getStripe();
  let sub = await prisma.subscription.findUnique({
    where: { userId: session.user.id },
  });

  let customerId = sub?.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: session.user.email,
      metadata: { userId: session.user.id },
    });
    customerId = customer.id;
    sub = await prisma.subscription.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        stripeCustomerId: customerId,
        plan: "free",
      },
      update: { stripeCustomerId: customerId },
    });
  }

  const checkout = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?billing=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?billing=cancel`,
    metadata: { userId: session.user.id },
  });

  return NextResponse.json({ url: checkout.url });
}
