import { describe, expect, it } from "vitest";
import {
  buildLeakSnapshot,
  discountMonthlyCents,
  extractLeaks,
  monthlySubscriptionCents,
  type InvoiceInput,
  type StripeExtractInput,
  type SubscriptionInput,
} from "./stripe-extract";

const NOW = 1_750_000_000; // fixed clock for determinism
const DAY = 24 * 60 * 60;

function sub(overrides: Partial<SubscriptionInput>): SubscriptionInput {
  return {
    id: "sub_1",
    status: "active",
    customerLabel: "a@example.com",
    items: [{ unitAmountCents: 9900, quantity: 1, interval: "month", intervalCount: 1 }],
    trialEnd: null,
    canceledAt: null,
    cancellationReason: null,
    cardExpYear: null,
    cardExpMonth: null,
    discounts: [],
    ...overrides,
  };
}

function invoice(overrides: Partial<InvoiceInput>): InvoiceInput {
  return {
    id: "in_1",
    customerLabel: "a@example.com",
    amountDueCents: 4900,
    attemptCount: 0,
    dueDate: null,
    createdAt: NOW - DAY,
    ...overrides,
  };
}

function input(overrides: Partial<StripeExtractInput>): StripeExtractInput {
  return { nowSec: NOW, subscriptions: [], openInvoices: [], ...overrides };
}

describe("monthlySubscriptionCents", () => {
  it("normalizes monthly, annual, quarterly, weekly, and quantity", () => {
    expect(
      monthlySubscriptionCents([
        { unitAmountCents: 9900, quantity: 1, interval: "month", intervalCount: 1 },
      ]),
    ).toBe(9900);
    expect(
      monthlySubscriptionCents([
        { unitAmountCents: 120000, quantity: 1, interval: "year", intervalCount: 1 },
      ]),
    ).toBe(10000);
    expect(
      monthlySubscriptionCents([
        { unitAmountCents: 30000, quantity: 1, interval: "month", intervalCount: 3 },
      ]),
    ).toBe(10000);
    expect(
      monthlySubscriptionCents([
        { unitAmountCents: 2500, quantity: 4, interval: "month", intervalCount: 1 },
      ]),
    ).toBe(10000);
    // weekly ≈ ×4.33
    expect(
      monthlySubscriptionCents([
        { unitAmountCents: 1000, quantity: 1, interval: "week", intervalCount: 1 },
      ]),
    ).toBe(4333);
  });

  it("ignores non-recurring or zero-amount items", () => {
    expect(
      monthlySubscriptionCents([
        { unitAmountCents: null, quantity: 1, interval: "month", intervalCount: 1 },
        { unitAmountCents: 5000, quantity: 1, interval: null, intervalCount: 1 },
      ]),
    ).toBe(0);
  });
});

describe("discountMonthlyCents", () => {
  it("computes percent-off against gross monthly value", () => {
    const s = sub({ discounts: [{ percentOff: 50, amountOffCents: null }] });
    expect(discountMonthlyCents(s)).toBe(4950);
  });

  it("normalizes amount-off by billing period (annual coupon → /12)", () => {
    const s = sub({
      items: [{ unitAmountCents: 120000, quantity: 1, interval: "year", intervalCount: 1 }],
      discounts: [{ percentOff: null, amountOffCents: 24000 }],
    });
    expect(discountMonthlyCents(s)).toBe(2000);
  });

  it("returns 0 with no discounts", () => {
    expect(discountMonthlyCents(sub({}))).toBe(0);
  });
});

describe("extractLeaks — category rules", () => {
  it("computes MRR from active + past_due only", () => {
    const result = extractLeaks(
      input({
        subscriptions: [
          sub({ id: "s1", status: "active" }),
          sub({ id: "s2", status: "past_due" }),
          sub({ id: "s3", status: "trialing" }),
          sub({ id: "s4", status: "canceled", canceledAt: NOW - DAY }),
        ],
      }),
    );
    expect(result.mrrCents).toBe(19800);
  });

  it("splits open invoices disjointly: attempted → failed_renewal, unattempted past-due → past_due", () => {
    const result = extractLeaks(
      input({
        openInvoices: [
          invoice({ id: "in_a", attemptCount: 2, amountDueCents: 5000 }),
          invoice({ id: "in_b", attemptCount: 0, dueDate: NOW - DAY, amountDueCents: 3000 }),
          invoice({ id: "in_c", attemptCount: 0, dueDate: NOW + DAY, amountDueCents: 9999 }), // not yet due
        ],
      }),
    );
    expect(result.categories.failed_renewal.amountCents).toBe(5000);
    expect(result.categories.past_due.amountCents).toBe(3000);
    // the not-yet-due invoice is counted nowhere
    const total =
      result.categories.failed_renewal.amountCents + result.categories.past_due.amountCents;
    expect(total).toBe(8000);
  });

  it("flags cards expired or expiring within 30 days, valid through end of exp month", () => {
    const nowDate = new Date(NOW * 1000);
    const thisYear = nowDate.getUTCFullYear();
    const thisMonth = nowDate.getUTCMonth() + 1; // 1-based
    const result = extractLeaks(
      input({
        subscriptions: [
          sub({ id: "s_exp", cardExpYear: thisYear, cardExpMonth: thisMonth }),
          sub({ id: "s_far", cardExpYear: thisYear + 2, cardExpMonth: thisMonth }),
        ],
      }),
    );
    expect(result.categories.expiring_card.items.map((i) => i.id)).toEqual(["s_exp"]);
    expect(result.categories.expiring_card.amountCents).toBe(9900);
  });

  it("classifies recent canceled trials and involuntary churn disjointly (trial wins)", () => {
    const result = extractLeaks(
      input({
        subscriptions: [
          // canceled during trial — counts as canceled_trial even though payment failed
          sub({
            id: "s_trial",
            status: "canceled",
            canceledAt: NOW - 5 * DAY,
            trialEnd: NOW - 4 * DAY,
            cancellationReason: "payment_failed",
          }),
          // canceled by payment failure, long past trial
          sub({
            id: "s_invol",
            status: "canceled",
            canceledAt: NOW - 2 * DAY,
            trialEnd: NOW - 200 * DAY,
            cancellationReason: "payment_failed",
          }),
          // voluntary cancellation — not a leak node
          sub({
            id: "s_vol",
            status: "canceled",
            canceledAt: NOW - 2 * DAY,
            cancellationReason: "cancellation_requested",
          }),
          // canceled too long ago — outside 30d window
          sub({
            id: "s_old",
            status: "canceled",
            canceledAt: NOW - 45 * DAY,
            cancellationReason: "payment_failed",
          }),
        ],
      }),
    );
    expect(result.categories.canceled_trial.items.map((i) => i.id)).toEqual(["s_trial"]);
    expect(result.categories.involuntary_spike.items.map((i) => i.id)).toEqual(["s_invol"]);
  });

  it("measures discount bleed only on live subscriptions", () => {
    const result = extractLeaks(
      input({
        subscriptions: [
          sub({ id: "s_disc", discounts: [{ percentOff: 30, amountOffCents: null }] }),
          sub({
            id: "s_dead",
            status: "canceled",
            canceledAt: NOW - DAY,
            discounts: [{ percentOff: 30, amountOffCents: null }],
          }),
        ],
      }),
    );
    expect(result.categories.discount_bleed.items.map((i) => i.id)).toEqual(["s_disc"]);
    expect(result.categories.discount_bleed.amountCents).toBe(2970);
  });

  it("caps drill-down items at 25 but keeps the true count", () => {
    const many = Array.from({ length: 40 }, (_, i) =>
      invoice({ id: `in_${i}`, attemptCount: 1, amountDueCents: 1000 + i }),
    );
    const result = extractLeaks(input({ openInvoices: many }));
    expect(result.categories.failed_renewal.items).toHaveLength(25);
    expect(result.categories.failed_renewal.count).toBe(40);
    // sorted desc by amount
    expect(result.categories.failed_renewal.items[0].id).toBe("in_39");
  });
});

describe("buildLeakSnapshot", () => {
  it("assembles nodes with basis labels and omits empty categories", () => {
    const snapshot = buildLeakSnapshot(
      input({
        subscriptions: [
          sub({ id: "s1" }),
          sub({
            id: "s_exp",
            cardExpYear: new Date(NOW * 1000).getUTCFullYear(),
            cardExpMonth: new Date(NOW * 1000).getUTCMonth() + 1,
          }),
        ],
        openInvoices: [invoice({ attemptCount: 1, amountDueCents: 9900 })],
      }),
    );

    const ids = snapshot.nodes.map((n) => n.id);
    expect(ids).toContain("failed_renewal");
    expect(ids).toContain("expiring_card");
    expect(ids).not.toContain("discount_bleed");

    const expiring = snapshot.nodes.find((n) => n.id === "expiring_card");
    expect(expiring?.basis).toBe("projected");
    const failed = snapshot.nodes.find((n) => n.id === "failed_renewal");
    expect(failed?.basis).toBe("measured");
    expect(failed?.items?.[0].label).toBe("a@example.com");

    // MRR from the two active subs = $198
    expect(snapshot.mrrIn).toBe(198);
  });

  it("never fabricates: zero input produces zero leaks", () => {
    const snapshot = buildLeakSnapshot(input({}));
    expect(snapshot.nodes).toHaveLength(0);
    expect(snapshot.totalLeakMonthly).toBe(0);
    expect(snapshot.leakIndex).toBe(0);
  });
});
