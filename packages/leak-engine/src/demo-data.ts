import type { LeakMapSnapshot, LeakNode } from "./types";
import { computeLeakIndex } from "./leak-index";

/**
 * Deterministic sample workspace ("Acme Metrics", a $28.4K-MRR indie SaaS).
 * Mirrors exactly what the live extraction produces — same categories,
 * same basis labels, same drill-down item shape.
 */
const DEMO_NODES: LeakNode[] = [
  {
    id: "failed_renewal",
    category: "failed_renewal",
    label: "Failed renewals",
    amountMonthly: 1240,
    customerCount: 18,
    severity: "critical",
    fixHint: "Enable recovery email sequence + align with Stripe smart retries",
    basis: "measured",
    items: [
      { id: "in_demo_9001", label: "ravi@parsleyapp.io", amountMonthly: 249 },
      { id: "in_demo_9002", label: "kate@northwindhq.com", amountMonthly: 199 },
      { id: "in_demo_9003", label: "billing@fjordlabs.no", amountMonthly: 149 },
      { id: "in_demo_9004", label: "sam@quietmetrics.dev", amountMonthly: 129 },
      { id: "in_demo_9005", label: "ops@brightstack.co", amountMonthly: 99 },
    ],
  },
  {
    id: "past_due",
    category: "past_due",
    label: "Past-due invoices",
    amountMonthly: 890,
    customerCount: 11,
    severity: "high",
    fixHint: "Send past-due playbook; retry on day 3 and 7",
    basis: "measured",
    items: [
      { id: "in_demo_9101", label: "accounts@tallgrass.farm", amountMonthly: 299 },
      { id: "in_demo_9102", label: "dev@pixelforge.gg", amountMonthly: 179 },
      { id: "in_demo_9103", label: "maya@looplane.app", amountMonthly: 119 },
    ],
  },
  {
    id: "expiring_card",
    category: "expiring_card",
    label: "Cards expiring (30d)",
    amountMonthly: 720,
    customerCount: 24,
    severity: "high",
    fixHint: "Pre-dunning: update payment method before renewal",
    basis: "projected",
    items: [
      { id: "sub_demo_9201", label: "jon@atlaslearn.io", amountMonthly: 89 },
      { id: "sub_demo_9202", label: "studio@vermilion.design", amountMonthly: 79 },
      { id: "sub_demo_9203", label: "tess@harborcrm.com", amountMonthly: 59 },
      { id: "sub_demo_9204", label: "hello@plumefinance.fr", amountMonthly: 49 },
    ],
  },
  {
    id: "canceled_trial",
    category: "canceled_trial",
    label: "Canceled trials (30d)",
    amountMonthly: 540,
    customerCount: 9,
    severity: "medium",
    fixHint: "Trial conversion sequence before day 14",
    basis: "measured",
    items: [
      { id: "sub_demo_9301", label: "arno@steadypace.run", amountMonthly: 99 },
      { id: "sub_demo_9302", label: "team@mossworks.nz", amountMonthly: 79 },
      { id: "sub_demo_9303", label: "lina@cobaltdocs.com", amountMonthly: 69 },
    ],
  },
  {
    id: "discount_bleed",
    category: "discount_bleed",
    label: "Discount bleed",
    amountMonthly: 481,
    customerCount: 31,
    severity: "medium",
    fixHint: "Audit long-running coupons; sunset or cap",
    basis: "measured",
    items: [
      { id: "sub_demo_9401", label: "LAUNCH50 · getmellow.app", amountMonthly: 45 },
      { id: "sub_demo_9402", label: "PODCAST30 · driftnote.fm", amountMonthly: 30 },
      { id: "sub_demo_9403", label: "LAUNCH50 · stackbird.dev", amountMonthly: 25 },
    ],
  },
  {
    id: "involuntary_spike",
    category: "involuntary_spike",
    label: "Involuntary churn (30d)",
    amountMonthly: 420,
    customerCount: 6,
    severity: "low",
    fixHint: "Subscriptions lost to payment failure; add pre-dunning + retry alignment",
    basis: "measured",
    items: [
      { id: "sub_demo_9501", label: "kim@papertrailapp.kr", amountMonthly: 129 },
      { id: "sub_demo_9502", label: "buzz@hivemetrics.io", amountMonthly: 99 },
      { id: "sub_demo_9503", label: "rd@signalcove.com", amountMonthly: 79 },
    ],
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

/**
 * Synthetic 12-week Leak Index history for demo mode — ends exactly at the
 * current demo snapshot so the trend chart and gauge always agree.
 */
export interface DemoTrendPoint {
  date: string; // ISO yyyy-mm-dd
  leakIndex: number;
  totalLeakMonthly: number;
}

export function getDemoLeakTrend(): DemoTrendPoint[] {
  const current = getDemoLeakMapSnapshot();
  // Hand-tuned story: leak creeping up, a spike, partial recovery, current state.
  const indexSeries = [52, 55, 54, 58, 61, 60, 66, 71, 84, 81, 76, current.leakIndex];
  const leakSeries = [2540, 2710, 2660, 2890, 3120, 3050, 3480, 3820, 4760, 4510, 4180,
    current.totalLeakMonthly];

  const today = new Date("2026-06-08T00:00:00Z");
  return indexSeries.map((leakIndex, i) => {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - (indexSeries.length - 1 - i) * 7);
    return {
      date: d.toISOString().slice(0, 10),
      leakIndex,
      totalLeakMonthly: leakSeries[i],
    };
  });
}
