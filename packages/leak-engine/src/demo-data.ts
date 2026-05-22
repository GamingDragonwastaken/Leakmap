import type { LeakMapSnapshot } from "./types";
import { computeLeakIndex } from "./leak-index";

const DEMO_NODES = [
  {
    id: "failed_renewal",
    category: "failed_renewal" as const,
    label: "Failed renewals",
    amountMonthly: 1240,
    customerCount: 18,
    severity: "critical" as const,
    fixHint: "Enable recovery email sequence + align with Stripe smart retries",
  },
  {
    id: "past_due",
    category: "past_due" as const,
    label: "Past-due invoices",
    amountMonthly: 890,
    customerCount: 11,
    severity: "high" as const,
    fixHint: "Send past-due playbook; retry on day 3 and 7",
  },
  {
    id: "expiring_card",
    category: "expiring_card" as const,
    label: "Cards expiring (30d)",
    amountMonthly: 720,
    customerCount: 24,
    severity: "high" as const,
    fixHint: "Pre-dunning: update payment method before renewal",
  },
  {
    id: "canceled_trial",
    category: "canceled_trial" as const,
    label: "Canceled paid trials",
    amountMonthly: 540,
    customerCount: 9,
    severity: "medium" as const,
    fixHint: "Trial conversion sequence before day 14",
  },
  {
    id: "discount_bleed",
    category: "discount_bleed" as const,
    label: "Discount bleed",
    amountMonthly: 481,
    customerCount: 31,
    severity: "medium" as const,
    fixHint: "Audit coupons active > 90 days; sunset or cap",
  },
  {
    id: "involuntary_spike",
    category: "involuntary_spike" as const,
    label: "Involuntary churn spike",
    amountMonthly: 420,
    customerCount: 6,
    severity: "low" as const,
    fixHint: "Compare to 90-day baseline; investigate processor declines",
  },
];

export function getDemoLeakMapSnapshot(): LeakMapSnapshot {
  const mrrIn = 28400;
  const index = computeLeakIndex(mrrIn, DEMO_NODES);

  return {
    mrrIn,
    totalLeakMonthly: index.totalLeakMonthly,
    leakIndex: index.score,
    nodes: DEMO_NODES,
  };
}
