import { getStripe } from "@/lib/stripe";
import { prisma } from "@leakmap/db";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_BILLING_WEBHOOK_SECRET ?? process.env.STRIPE_WEBHOOK_SECRET;

  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    let userId = session.metadata?.userId ?? session.client_reference_id ?? undefined;

    if (!userId && session.customer_details?.email) {
      const user = await prisma.user.findUnique({
        where: { email: session.customer_details.email },
      });
      userId = user?.id;
    }

    const customerId = session.customer as string | null;
    const subId = session.subscription as string | null;
    if (userId) {
      await prisma.subscription.upsert({
        where: { userId },
        create: {
          userId,
          stripeCustomerId: customerId ?? undefined,
          stripeSubscriptionId: subId ?? undefined,
          plan: "pro",
          status: "active",
        },
        update: {
          stripeCustomerId: customerId ?? undefined,
          stripeSubscriptionId: subId ?? undefined,
          plan: "pro",
          status: "active",
        },
      });
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const record = await prisma.subscription.findFirst({
      where: { stripeSubscriptionId: sub.id },
    });
    if (record) {
      await prisma.subscription.update({
        where: { id: record.id },
        data: { plan: "free", status: "canceled" },
      });
    }
  }

  return NextResponse.json({ received: true });
}
