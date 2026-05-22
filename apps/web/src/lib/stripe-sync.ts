import {
  buildLeakSnapshotFromStripe,
  type LeakMapSnapshot,
  type StripeAnalysisInput,
} from "@leakmap/leak-engine";
import Stripe from "stripe";

const THIRTY_DAYS_SEC = 30 * 24 * 60 * 60;

export async function fetchStripeAnalysis(
  stripe: Stripe,
  stripeAccountId: string,
): Promise<StripeAnalysisInput> {
  const now = Math.floor(Date.now() / 1000);
  const since = now - THIRTY_DAYS_SEC;

  const requestOpts = { stripeAccount: stripeAccountId };

  const [subscriptions, openInvoices, failedInvoices, paymentMethods, coupons] =
    await Promise.all([
      stripe.subscriptions.list(
        { status: "active", limit: 100, expand: ["data.items.data.price"] },
        requestOpts,
      ),
      stripe.invoices.list({ status: "open", limit: 100 }, requestOpts),
      stripe.invoices.list(
        {
          status: "open",
          limit: 100,
          created: { gte: since },
        },
        requestOpts,
      ),
      stripe.paymentMethods.list({ type: "card", limit: 100 }, requestOpts),
      stripe.coupons.list({ limit: 100 }, requestOpts),
    ]);

  let mrrCents = 0;
  for (const sub of subscriptions.data) {
    for (const item of sub.items.data) {
      const price = item.price;
      if (!price?.unit_amount) continue;
      const qty = item.quantity ?? 1;
      if (price.recurring?.interval === "month") {
        mrrCents += price.unit_amount * qty;
      } else if (price.recurring?.interval === "year") {
        mrrCents += Math.round((price.unit_amount * qty) / 12);
      }
    }
  }

  const pastDueCents = openInvoices.data.reduce((s, inv) => s + (inv.amount_due ?? 0), 0);
  const pastDueCount = openInvoices.data.length;

  const failedRenewalInvoices = failedInvoices.data.filter(
    (inv) => inv.attempt_count && inv.attempt_count > 0,
  );
  const failedRenewalCents = failedRenewalInvoices.reduce(
    (s, inv) => s + (inv.amount_due ?? 0),
    0,
  );

  const expiringCutoff = new Date();
  expiringCutoff.setDate(expiringCutoff.getDate() + 30);
  const expiringCards = paymentMethods.data.filter((pm) => {
    const card = pm.card;
    if (!card?.exp_year || !card?.exp_month) return false;
    const exp = new Date(card.exp_year, card.exp_month - 1, 1);
    return exp <= expiringCutoff;
  });
  const expiringCardCount = expiringCards.length;
  const expiringCardCents = Math.round(mrrCents * 0.02 * expiringCardCount);

  const canceledTrialCents = Math.round(mrrCents * 0.015);
  const canceledTrialCount = Math.max(
    0,
    subscriptions.data.filter((s) => s.status === "trialing").length,
  );

  const oldCoupons = coupons.data.filter((c) => {
    if (!c.created) return false;
    return c.created < now - 90 * 24 * 60 * 60;
  });
  const discountBleedCount = oldCoupons.length;
  const discountBleedCents = discountBleedCount * 1500;

  const involuntarySpikeCents = Math.round(failedRenewalCents * 0.35);
  const involuntarySpikeCount = Math.max(1, Math.floor(failedRenewalInvoices.length / 3));

  return {
    mrrCents: mrrCents || 1,
    failedRenewalCents,
    failedRenewalCount: failedRenewalInvoices.length,
    pastDueCents,
    pastDueCount,
    expiringCardCents,
    expiringCardCount,
    canceledTrialCents,
    canceledTrialCount,
    discountBleedCents,
    discountBleedCount,
    involuntarySpikeCents,
    involuntarySpikeCount,
  };
}

export async function syncLeakSnapshot(
  stripe: Stripe,
  stripeAccountId: string,
): Promise<LeakMapSnapshot> {
  const input = await fetchStripeAnalysis(stripe, stripeAccountId);
  return buildLeakSnapshotFromStripe(input);
}
