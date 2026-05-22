"use client";

import { useMemo, useState } from "react";
import { formatUsd } from "@/lib/format";

export function RoiCalculator() {
  const [mrr, setMrr] = useState(15000);
  const [churnPct, setChurnPct] = useState(5);
  const [involuntaryShare, setInvoluntaryShare] = useState(30);

  const { atRisk, recoverable, paybackDays } = useMemo(() => {
    const monthlyChurn = mrr * (churnPct / 100);
    const involuntary = monthlyChurn * (involuntaryShare / 100);
    const recoverableAmount = involuntary * 0.2;
    const toolCost = 39;
    const payback = recoverableAmount > 0 ? Math.ceil((toolCost / recoverableAmount) * 30) : 0;
    return {
      atRisk: involuntary,
      recoverable: recoverableAmount,
      paybackDays: Math.min(payback, 30),
    };
  }, [mrr, churnPct, involuntaryShare]);

  return (
    <div className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
      <h3 className="text-lg font-semibold text-white">ROI calculator</h3>
      <p className="mt-1 text-sm text-gray-400">
        Estimate incremental recovery vs Stripe retries alone (~35% baseline).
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
          <dt className="text-xs text-gray-500">At risk / mo</dt>
          <dd className="mt-1 text-lg font-semibold text-amber-300 tabular-nums">
            {formatUsd(atRisk)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Recoverable / mo</dt>
          <dd className="mt-1 text-lg font-semibold text-emerald-400 tabular-nums">
            {formatUsd(recoverable)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Payback</dt>
          <dd className="mt-1 text-lg font-semibold text-white tabular-nums">
            ~{paybackDays}d
          </dd>
        </div>
      </dl>
    </div>
  );
}
