import { getStripe } from "@/lib/stripe";
import { syncLeakSnapshot } from "@/lib/stripe-sync";
import { persistLeakSnapshot } from "@/lib/leak-data";
import { prisma } from "@leakmap/db";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

const RELEVANT_EVENTS = new Set([
  "invoice.payment_failed",
  "invoice.paid",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "payment_method.attached",
]);

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (err) {
    console.error("Webhook signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (!RELEVANT_EVENTS.has(event.type)) {
    return NextResponse.json({ received: true });
  }

  const accountId =
    event.account ??
    (event.data.object as { account?: string }).account ??
    null;

  if (!accountId) {
    return NextResponse.json({ received: true });
  }

  const connection = await prisma.stripeConnection.findFirst({
    where: { stripeAccountId: accountId },
  });

  if (!connection) {
    return NextResponse.json({ received: true });
  }

  const existing = await prisma.webhookEvent.findUnique({
    where: { stripeEventId: event.id },
  });
  if (existing) {
    return NextResponse.json({ received: true });
  }

  await prisma.webhookEvent.create({
    data: {
      stripeEventId: event.id,
      type: event.type,
      connectionId: connection.id,
    },
  });

  try {
    const stripe = getStripe();
    const snapshot = await syncLeakSnapshot(stripe, connection.stripeAccountId);
    await persistLeakSnapshot(connection.id, snapshot);
    await prisma.stripeConnection.update({
      where: { id: connection.id },
      data: { lastSyncAt: new Date() },
    });
  } catch (e) {
    console.error("Webhook sync failed", e);
  }

  return NextResponse.json({ received: true });
}
