export type LeakCategory =
  | "failed_renewal"
  | "past_due"
  | "canceled_trial"
  | "expiring_card"
  | "discount_bleed"
  | "involuntary_spike";

export type LeakSeverity = "low" | "medium" | "high" | "critical";

export interface LeakNode {
  id: string;
  category: LeakCategory;
  label: string;
  amountMonthly: number;
  customerCount: number;
  severity: LeakSeverity;
  fixHint: string;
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
