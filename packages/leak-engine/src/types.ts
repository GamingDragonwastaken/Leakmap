export type LeakCategory =
  | "failed_renewal"
  | "past_due"
  | "canceled_trial"
  | "expiring_card"
  | "discount_bleed"
  | "involuntary_spike";

export type LeakSeverity = "low" | "medium" | "high" | "critical";

/**
 * measured  — summed from real Stripe objects (invoices, subscriptions)
 * projected — real objects, but the dollar amount is forward-looking
 *             (e.g. subscription value whose card expires within 30 days)
 */
export type LeakBasis = "measured" | "projected";

/** One affected customer/invoice behind a leak node — powers drill-down. */
export interface LeakNodeItem {
  id: string;
  label: string;
  amountMonthly: number;
}

export interface LeakNode {
  id: string;
  category: LeakCategory;
  label: string;
  amountMonthly: number;
  customerCount: number;
  severity: LeakSeverity;
  fixHint: string;
  basis: LeakBasis;
  items?: LeakNodeItem[];
}

export interface LeakMapSnapshot {
  mrrIn: number;
  totalLeakMonthly: number;
  leakIndex: number;
  nodes: LeakNode[];
}

export interface LeakIndexResult {
  score: number;
  totalLeakMonthly: number;
  mrrIn: number;
  leakRatio: number;
}
