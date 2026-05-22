import type { LeakMapSnapshot, LeakNode, LeakSeverity } from "./types";
import { computeLeakIndex } from "./leak-index";

export interface StripeAnalysisInput {
  mrrCents: number;
  failedRenewalCents: number;
  failedRenewalCount: number;
  pastDueCents: number;
  pastDueCount: number;
  expiringCardCents: number;
  expiringCardCount: number;
  canceledTrialCents: number;
  canceledTrialCount: number;
  discountBleedCents: number;
  discountBleedCount: number;
  involuntarySpikeCents: number;
  involuntarySpikeCount: number;
}

function centsToMonthly(cents: number): number {
  return Math.round(cents / 100);
}

function severityFromRatio(amount: number, mrr: number): LeakSeverity {
  const ratio = amount / Math.max(mrr, 1);
  if (ratio >= 0.08) return "critical";
  if (ratio >= 0.04) return "high";
  if (ratio >= 0.02) return "medium";
  return "low";
}

function node(
  id: LeakNode["category"],
  label: string,
  amountCents: number,
  customerCount: number,
  fixHint: string,
  mrrMonthly: number,
): LeakNode | null {
  const amountMonthly = centsToMonthly(amountCents);
  if (amountMonthly <= 0 && customerCount <= 0) return null;

  return {
    id,
    category: id,
    label,
    amountMonthly: amountMonthly || 1,
    customerCount,
    severity: severityFromRatio(amountMonthly || 1, mrrMonthly),
    fixHint,
  };
}

export function buildLeakSnapshotFromStripe(input: StripeAnalysisInput): LeakMapSnapshot {
  const mrrIn = centsToMonthly(input.mrrCents);

  const candidates = [
    node(
      "failed_renewal",
      "Failed renewals",
      input.failedRenewalCents,
      input.failedRenewalCount,
      "Enable recovery email sequence + align with Stripe smart retries",
      mrrIn,
    ),
    node(
      "past_due",
      "Past-due invoices",
      input.pastDueCents,
      input.pastDueCount,
      "Send past-due playbook; retry on day 3 and 7",
      mrrIn,
    ),
    node(
      "expiring_card",
      "Cards expiring (30d)",
      input.expiringCardCents,
      input.expiringCardCount,
      "Pre-dunning: update payment method before renewal",
      mrrIn,
    ),
    node(
      "canceled_trial",
      "Canceled paid trials",
      input.canceledTrialCents,
      input.canceledTrialCount,
      "Trial conversion sequence before day 14",
      mrrIn,
    ),
    node(
      "discount_bleed",
      "Discount bleed",
      input.discountBleedCents,
      input.discountBleedCount,
      "Audit coupons active > 90 days; sunset or cap",
      mrrIn,
    ),
    node(
      "involuntary_spike",
      "Involuntary churn spike",
      input.involuntarySpikeCents,
      input.involuntarySpikeCount,
      "Compare to 90-day baseline; investigate processor declines",
      mrrIn,
    ),
  ].filter((n): n is LeakNode => n !== null);

  const nodes = candidates.length > 0 ? candidates : [];
  const index = computeLeakIndex(mrrIn, nodes);

  return {
    mrrIn,
    totalLeakMonthly: index.totalLeakMonthly,
    leakIndex: index.score,
    nodes,
  };
}
