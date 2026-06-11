/**
 * Fetches Stripe data and maps it to plain shapes for @leakmap/leak-engine.
 * All leak DETECTION lives in the engine (hard rule) — this file only
 * paginates, maps, and guards. Every dollar passed onward comes from a real
 * Stripe object; nothing here estimates.
 */
import {
  buildLeakSnapshot,
  type InvoiceInput,
  type LeakMapSnapshot,
  type SubscriptionInput,
} from "@leakmap/leak-engine";
import Stripe from "stripe";

/** Per-object-type fetch guardrail. The ICP is sub-$100K-MRR SaaS, which fits
 * comfortably; larger accounts get a correct-but-truncated snapshot. */
const FETCH_CAP = 1000;
const DAY_SEC = 24 * 60 * 60;
/** Only canceled subscriptions from the last ~60 days matter to the 30-day
 * leak windows; fetch with margin. */
const CANCELED_LOOKBACK_SEC = 60 * DAY_SEC;

function labelForCustomer(customer: Stripe.Subscription["customer"] | null): string | null {
  if (!customer) return null;
  if (typeof customer === "string") return customer;
  if ("deleted" in customer && customer.deleted) return customer.id;
  return customer.email ?? customer.id;
}

function mapSubscription(sub: Stripe.Subscription): SubscriptionInput {
  const pm = sub.default_payment_method;
  const card = pm && typeof pm !== "string" ? pm.card : undefined;

  const discounts: SubscriptionInput["discounts"] = [];
  for (const d of sub.discounts ?? []) {
    if (typeof d === "string" || !d.coupon) continue;
    discounts.push({
      percentOff: d.coupon.percent_off ?? null,
      amountOffCents: d.coupon.amount_off ?? null,
    });
  }

  return {
    id: sub.id,
    status: sub.status,
    customerLabel: labelForCustomer(sub.customer) ?? sub.id,
    items: sub.items.data.map((item) => ({
      unitAmountCents: item.price?.unit_amount ?? null,
      quantity: item.quantity ?? 1,
      interval: item.price?.recurring?.interval ?? null,
      intervalCount: item.price?.recurring?.interval_count ?? 1,
    })),
    trialEnd: sub.trial_end,
    canceledAt: sub.canceled_at,
    cancellationReason: sub.cancellation_details?.reason ?? null,
    cardExpYear: card?.exp_year ?? null,
    cardExpMonth: card?.exp_month ?? null,
    discounts,
  };
}

function mapInvoice(inv: Stripe.Invoice): InvoiceInput {
  const customer =
    inv.customer_email ??
    (typeof inv.customer === "string" ? inv.customer : inv.customer?.id) ??
    inv.id ??
    "unknown";
  return {
    id: inv.id ?? "unknown",
    customerLabel: customer,
    amountDueCents: inv.amount_due ?? 0,
    attemptCount: inv.attempt_count ?? 0,
    dueDate: inv.due_date,
    createdAt: inv.created,
  };
}

async function listSubscriptions(
  stripe: Stripe,
  stripeAccountId: string,
  params: Stripe.SubscriptionListParams,
): Promise<Stripe.Subscription[]> {
  const out: Stripe.Subscription[] = [];
  const list = stripe.subscriptions.list(
    {
      limit: 100,
      expand: ["data.default_payment_method", "data.customer", "data.discounts"],
      ...params,
    },
    { stripeAccount: stripeAccountId },
  );
  for await (const sub of list) {
    out.push(sub);
    if (out.length >= FETCH_CAP) break;
  }
  return out;
}

export async function fetchStripeData(
  stripe: Stripe,
  stripeAccountId: string,
): Promise<{ subscriptions: SubscriptionInput[]; openInvoices: InvoiceInput[] }> {
  const nowSec = Math.floor(Date.now() / 1000);

  const [active, pastDue, canceled] = await Promise.all([
    listSubscriptions(stripe, stripeAccountId, { status: "active" }),
    listSubscriptions(stripe, stripeAccountId, { status: "past_due" }),
    listSubscriptions(stripe, stripeAccountId, {
      status: "canceled",
      created: { gte: nowSec - 13 * 30 * DAY_SEC },
    }),
  ]);

  const canceledCutoff = nowSec - CANCELED_LOOKBACK_SEC;
  const recentCanceled = canceled.filter(
    (sub) => sub.canceled_at !== null && sub.canceled_at >= canceledCutoff,
  );

  const openInvoices: InvoiceInput[] = [];
  const invoiceList = stripe.invoices.list(
    { status: "open", limit: 100 },
    { stripeAccount: stripeAccountId },
  );
  for await (const inv of invoiceList) {
    openInvoices.push(mapInvoice(inv));
    if (openInvoices.length >= FETCH_CAP) break;
  }

  return {
    subscriptions: [...active, ...pastDue, ...recentCanceled].map(mapSubscription),
    openInvoices,
  };
}

export async function syncLeakSnapshot(
  stripe: Stripe,
  stripeAccountId: string,
): Promise<LeakMapSnapshot> {
  const { subscriptions, openInvoices } = await fetchStripeData(stripe, stripeAccountId);
  return buildLeakSnapshot({
    nowSec: Math.floor(Date.now() / 1000),
    subscriptions,
    openInvoices,
  });
}
