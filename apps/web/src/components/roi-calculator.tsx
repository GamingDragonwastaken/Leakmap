"use client";

import { useMemo, useState } from "react";
import { formatUsd } from "@/lib/format";

/**
 * Recovery model: Stripe smart retries alone recover roughly a third of
 * involuntary churn. Layering pre-dunning (expiring cards), recovery emails,
 * and retry alignment on top moves total recovery to ~60–80% in published
 * dunning benchmarks — so the incremental share attributable to tooling is
 * ~25–45 percentage points. We show that as a range, not a point estimate.
 */
const INCREMENTAL_RECOVERY_LOW = 0.25;
const INCREMENTAL_RECOVERY_HIGH = 0.45;
const PRO_PRICE_MONTHLY = 39;

export function RoiCalculator() {
  const [mrr, setMrr] = useState(28000);
  const [churnPct, setChurnPct] = useState(5);
  const [involuntaryShare, setInvoluntaryShare] = useState(30);

  const { atRisk, recoverLow, recoverHigh, paybackDays } = useMemo(() => {
    const monthlyChurn = mrr * (churnPct / 100);
    const involuntary = monthlyChurn * (involuntaryShare / 100);
    const low = involuntary * INCREMENTAL_RECOVERY_LOW;
    const high = involuntary * INCREMENTAL_RECOVERY_HIGH;
    const payback = low > 0 ? Math.ceil((PRO_PRICE_MONTHLY / low) * 30) : 0;
    return {
      atRisk: involuntary,
      recoverLow: low,
      recoverHigh: high,
      paybackDays: Math.min(payback, 99),
    };
  }, [mrr, churnPct, involuntaryShare]);

  return (
    <div className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
      <h3 className="text-lg font-semibold text-white">ROI calculator</h3>
      <p className="mt-1 text-sm text-gray-400">
        Incremental recovery beyond Stripe smart retries (~35% baseline).
      </p>
      <div className="mt-6 space-y-4">
        <label className="block text-sm">
          <span className="text-gray-400">MRR</span>
          <input
            type="range"
            min={2000}
            max={100000}
            step={500}
            value={mrr}
            onChange={(e) => setMrr(Number(e.target.value))}
            className="mt-2 w-full accent-sky-500"
          />
          <span className="tabular-nums text-white">{formatUsd(mrr)}</span>
        </label>
        <label className="block text-sm">
          <span className="text-gray-400">Monthly churn %</span>
          <input
            type="range"
            min={1}
            max={12}
            value={churnPct}
            onChange={(e) => setChurnPct(Number(e.target.value))}
            className="mt-2 w-full accent-sky-500"
          />
          <span className="tabular-nums text-white">{churnPct}%</span>
        </label>
        <label className="block text-sm">
          <span className="text-gray-400">Involuntary share of churn</span>
          <input
            type="range"
            min={10}
            max={50}
            value={involuntaryShare}
            onChange={(e) => setInvoluntaryShare(Number(e.target.value))}
            className="mt-2 w-full accent-sky-500"
          />
          <span className="tabular-nums text-white">{involuntaryShare}%</span>
        </label>
      </div>
      <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-gray-800 pt-6 text-center">
        <div>
          <dt className="text-xs text-gray-500">Involuntary churn / mo</dt>
          <dd className="mt-1 text-lg font-semibold text-amber-300 tabular-nums">
            {formatUsd(atRisk)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Recoverable / mo</dt>
          <dd className="mt-1 text-lg font-semibold text-emerald-400 tabular-nums">
            {formatUsd(recoverLow)}–{formatUsd(recoverHigh)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Payback vs $39/mo</dt>
          <dd className="mt-1 text-lg font-semibold text-white tabular-nums">
            ~{paybackDays}d
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-center text-[11px] leading-relaxed text-gray-500">
        Range = 25–45% incremental recovery over retries alone, per dunning-industry
        benchmarks. Conservative bound used for payback.
      </p>
    </div>
  );
}
