/**
 * Pure leak detection over plain Stripe-shaped data.
 *
 * Every dollar here is traceable to a real Stripe object. Nothing is
 * estimated from a flat percentage of MRR. The web app maps Stripe SDK
 * objects to these input shapes and never does detection itself
 * (hard rule: detection lives in leak-engine only).
 */
import type {
  LeakBasis,
  LeakCategory,
  LeakMapSnapshot,
  LeakNode,
  LeakNodeItem,
  LeakSeverity,
} from "./types";
import { computeLeakIndex } from "./leak-index";

const DAY_SEC = 24 * 60 * 60;
const THIRTY_DAYS_SEC = 30 * DAY_SEC;
/** A trial cancellation within this grace after trial_end still counts as a lost trial. */
const TRIAL_GRACE_SEC = 3 * DAY_SEC;
/** Cap drill-down items per node to keep snapshots small. */
const MAX_ITEMS_PER_NODE = 25;

// ---------- input shapes (duck-typed subsets of Stripe objects) ----------

export interface SubscriptionItemInput {
  unitAmountCents: number | null;
  quantity: number;
  interval: "day" | "week" | "month" | "year" | null;
  intervalCount: number;
}

export interface DiscountInput {
  percentOff: number | null;
  amountOffCents: number | null;
}

export interface SubscriptionInput {
  id: string;
  status: string;
  /** Customer email when known, else customer id — used for drill-down labels. */
  customerLabel: string;
  items: SubscriptionItemInput[];
  trialEnd: number | null;
  canceledAt: number | null;
  /** Stripe cancellation_details.reason */
  cancellationReason: string | null;
  cardExpYear: number | null;
  cardExpMonth: number | null;
  discounts: DiscountInput[];
}

export interface InvoiceInput {
  id: string;
  customerLabel: string;
  amountDueCents: number;
  attemptCount: number;
  dueDate: number | null;
  createdAt: number;
}

export interface StripeExtractInput {
  nowSec: number;
  /** Subscriptions of any status (include canceled from roughly the last year). */
  subscriptions: SubscriptionInput[];
  /** Invoices with status "open". */
  openInvoices: InvoiceInput[];
}

// ---------- money normalization ----------

const MONTHS_PER_INTERVAL: Record<string, number> = {
  month: 1,
  year: 12,
  week: 12 / 52,
  day: 12 / 365,
};

export function monthlySubscriptionCents(items: SubscriptionItemInput[]): number {
  let total = 0;
  for (const item of items) {
    if (!item.unitAmountCents || !item.interval) continue;
    const months = MONTHS_PER_INTERVAL[item.interval] * Math.max(item.intervalCount, 1);
    if (!months) continue;
    total += (item.unitAmountCents * Math.max(item.quantity, 1)) / months;
  }
  return Math.round(total);
}

/**
 * Monthly dollars given away by active discounts on a subscription.
 * amount_off applies per billing period, so it is normalized by the
 * dominant (first) item's interval — a documented approximation.
 */
export function discountMonthlyCents(sub: SubscriptionInput): number {
  if (sub.discounts.length === 0) return 0;
  const gross = monthlySubscriptionCents(sub.items);
  const firstInterval = sub.items.find((i) => i.interval)?.interval ?? "month";
  const firstCount = Math.max(sub.items.find((i) => i.interval)?.intervalCount ?? 1, 1);
  const monthsPerPeriod = (MONTHS_PER_INTERVAL[firstInterval] ?? 1) * firstCount;

  let total = 0;
  for (const d of sub.discounts) {
    if (d.percentOff) {
      total += (gross * d.percentOff) / 100;
    } else if (d.amountOffCents && monthsPerPeriod > 0) {
      total += d.amountOffCents / monthsPerPeriod;
    }
  }
  return Math.round(total);
}

// ---------- category extraction ----------

interface RawItem {
  id: string;
  label: string;
  amountCents: number;
}

interface CategoryAccumulator {
  amountCents: number;
  /** True affected count — items below is capped for display. */
  count: number;
  items: LeakNodeItem[];
  /** Internal: full-precision items, converted + capped during finalization. */
  rawItems: RawItem[];
}

function emptyCategory(): CategoryAccumulator {
  return { amountCents: 0, count: 0, items: [], rawItems: [] };
}

function addItem(acc: CategoryAccumulator, id: string, label: string, amountCents: number) {
  acc.amountCents += amountCents;
  acc.count += 1;
  acc.rawItems.push({ id, label, amountCents });
}

export interface ExtractedLeaks {
  mrrCents: number;
  categories: Record<LeakCategory, CategoryAccumulator>;
}

export function extractLeaks(input: StripeExtractInput): ExtractedLeaks {
  const { nowSec, subscriptions, openInvoices } = input;
  const recentCutoff = nowSec - THIRTY_DAYS_SEC;
  const expiryCutoff = nowSec + THIRTY_DAYS_SEC;

  const categories: Record<LeakCategory, CategoryAccumulator> = {
    failed_renewal: emptyCategory(),
    past_due: emptyCategory(),
    expiring_card: emptyCategory(),
    canceled_trial: emptyCategory(),
    discount_bleed: emptyCategory(),
    involuntary_spike: emptyCategory(),
  };

  // MRR = contracted recurring revenue: active + past_due subscriptions.
  let mrrCents = 0;
  for (const sub of subscriptions) {
    if (sub.status === "active" || sub.status === "past_due") {
      mrrCents += monthlySubscriptionCents(sub.items);
    }
  }

  // Open invoices split disjointly by whether Stripe has attempted collection:
  // attempted ≥1 → failed renewal (in retry); 0 attempts + past due date → past_due.
  for (const inv of openInvoices) {
    if (inv.amountDueCents <= 0) continue;
    if (inv.attemptCount >= 1) {
      addItem(categories.failed_renewal, inv.id, inv.customerLabel, inv.amountDueCents);
    } else if (inv.dueDate !== null && inv.dueDate < nowSec) {
      addItem(categories.past_due, inv.id, inv.customerLabel, inv.amountDueCents);
    }
  }

  for (const sub of subscriptions) {
    const monthly = monthlySubscriptionCents(sub.items);

    if (sub.status === "active" || sub.status === "past_due") {
      // Card already expired or expiring within 30 days (card valid through end of exp month).
      if (sub.cardExpYear && sub.cardExpMonth && monthly > 0) {
        const expEndSec = Date.UTC(sub.cardExpYear, sub.cardExpMonth, 1) / 1000;
        if (expEndSec <= expiryCutoff) {
          addItem(categories.expiring_card, sub.id, sub.customerLabel, monthly);
        }
      }

      const discount = discountMonthlyCents(sub);
      if (discount > 0) {
        addItem(categories.discount_bleed, sub.id, sub.customerLabel, discount);
      }
    }

    if (sub.status === "canceled" && sub.canceledAt && sub.canceledAt >= recentCutoff) {
      const diedDuringTrial =
        sub.trialEnd !== null && sub.canceledAt <= sub.trialEnd + TRIAL_GRACE_SEC;

      if (diedDuringTrial && monthly > 0) {
        addItem(categories.canceled_trial, sub.id, sub.customerLabel, monthly);
      } else if (
        (sub.cancellationReason === "payment_failed" ||
          sub.cancellationReason === "payment_disputed") &&
        monthly > 0
      ) {
        addItem(categories.involuntary_spike, sub.id, sub.customerLabel, monthly);
      }
    }
  }

  for (const cat of Object.values(categories)) {
    cat.rawItems.sort((a, b) => b.amountCents - a.amountCents);
    cat.items = cat.rawItems.slice(0, MAX_ITEMS_PER_NODE).map((item) => ({
      id: item.id,
      label: item.label,
      amountMonthly: Math.round(item.amountCents / 100),
    }));
    cat.rawItems = [];
  }

  return { mrrCents, categories };
}

// ---------- snapshot assembly ----------

function severityFromRatio(amountMonthly: number, mrrMonthly: number): LeakSeverity {
  const ratio = amountMonthly / Math.max(mrrMonthly, 1);
  if (ratio >= 0.08) return "critical";
  if (ratio >= 0.04) return "high";
  if (ratio >= 0.02) return "medium";
  return "low";
}

const NODE_META: Record<
  LeakCategory,
  { label: string; fixHint: string; basis: LeakBasis }
> = {
  failed_renewal: {
    label: "Failed renewals",
    fixHint: "Enable recovery email sequence + align with Stripe smart retries",
    basis: "measured",
  },
  past_due: {
    label: "Past-due invoices",
    fixHint: "Send past-due playbook; retry on day 3 and 7",
    basis: "measured",
  },
  expiring_card: {
    label: "Cards expiring (30d)",
    fixHint: "Pre-dunning: update payment method before renewal",
    basis: "projected",
  },
  canceled_trial: {
    label: "Canceled trials (30d)",
    fixHint: "Trial conversion sequence before day 14",
    basis: "measured",
  },
  discount_bleed: {
    label: "Discount bleed",
    fixHint: "Audit long-running coupons; sunset or cap",
    basis: "measured",
  },
  involuntary_spike: {
    label: "Involuntary churn (30d)",
    fixHint: "Subscriptions lost to payment failure; add pre-dunning + retry alignment",
    basis: "measured",
  },
};

export function buildLeakSnapshot(input: StripeExtractInput): LeakMapSnapshot {
  const { mrrCents, categories } = extractLeaks(input);
  const mrrIn = Math.round(mrrCents / 100);

  const nodes: LeakNode[] = [];
  for (const [category, acc] of Object.entries(categories) as Array<
    [LeakCategory, CategoryAccumulator]
  >) {
    if (acc.amountCents <= 0) continue;
    const amountMonthly = Math.round(acc.amountCents / 100);
    if (amountMonthly <= 0) continue;
    const meta = NODE_META[category];
    nodes.push({
      id: category,
      category,
      label: meta.label,
      amountMonthly,
      customerCount: acc.count,
      severity: severityFromRatio(amountMonthly, mrrIn),
      fixHint: meta.fixHint,
      basis: meta.basis,
      items: acc.items,
    });
  }

  nodes.sort((a, b) => b.amountMonthly - a.amountMonthly);
  const index = computeLeakIndex(mrrIn, nodes);

  return {
    mrrIn: index.mrrIn,
    totalLeakMonthly: index.totalLeakMonthly,
    leakIndex: index.score,
    nodes,
  };
}
