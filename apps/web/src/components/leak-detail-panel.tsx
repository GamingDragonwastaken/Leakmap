"use client";

import type { LeakNode } from "@leakmap/leak-engine";
import { formatUsd } from "@/lib/format";
import { useState } from "react";

interface LeakDetailPanelProps {
  node: LeakNode | null;
  canAct?: boolean;
  connectionId?: string;
}

/** Categories with an actual automated email sequence behind the toggle. */
const SEQUENCED_CATEGORIES = new Set(["failed_renewal", "past_due", "expiring_card"]);

export function LeakDetailPanel({ node, canAct = false }: LeakDetailPanelProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!node) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-700 p-8 text-center text-sm text-gray-500">
        Select a leak branch to see who is affected and the fix playbook.
      </div>
    );
  }

  const hasSequence = SEQUENCED_CATEGORIES.has(node.category);

  async function toggleRecovery(enable: boolean) {
    if (!node) return;
    setLoading(true);
    setMessage(null);
    const res = await fetch("/api/recovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: node.category, enabled: enable }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setMessage(data.error ?? "Failed");
      return;
    }
    setMessage(enable ? "Recovery sequence enabled" : "Recovery sequence disabled");
  }

  return (
    <div className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
      <p className="text-xs uppercase tracking-widest text-gray-500">Fix action</p>
      <div className="mt-1 flex items-center gap-2">
        <h3 className="text-xl font-semibold text-white">{node.label}</h3>
        {node.basis === "projected" && (
          <span
            className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-300"
            title="Forward-looking: real subscriptions whose renewal is at risk, not collected losses"
          >
            projected
          </span>
        )}
      </div>
      <p className="mt-3 text-3xl font-semibold tabular-nums text-rose-300">
        {formatUsd(node.amountMonthly)}
        <span className="text-base font-normal text-gray-500">/mo at risk</span>
      </p>
      <p className="mt-4 text-sm leading-relaxed text-gray-300">{node.fixHint}</p>

      {node.items && node.items.length > 0 && (
        <div className="mt-6">
          <p className="text-xs uppercase tracking-widest text-gray-500">
            Affected ({node.customerCount})
          </p>
          <ul className="mt-2 max-h-44 space-y-1 overflow-y-auto pr-1 text-sm">
            {node.items.map((item) => (
              <li key={item.id} className="flex items-baseline justify-between gap-3">
                <span className="truncate text-gray-300">{item.label}</span>
                <span className="shrink-0 tabular-nums text-gray-500">
                  {formatUsd(item.amountMonthly)}
                </span>
              </li>
            ))}
          </ul>
          {node.customerCount > node.items.length && (
            <p className="mt-1 text-xs text-gray-600">
              Top {node.items.length} shown of {node.customerCount}.
            </p>
          )}
        </div>
      )}

      {canAct ? (
        hasSequence ? (
          <div className="mt-6 space-y-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => toggleRecovery(true)}
              className="w-full rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-500 disabled:opacity-50 transition-colors"
            >
              Enable recovery sequence
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => toggleRecovery(false)}
              className="w-full rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:border-gray-500"
            >
              Disable
            </button>
            {message && <p className="text-xs text-gray-400">{message}</p>}
          </div>
        ) : (
          <p className="mt-6 text-xs text-gray-500">
            This leak type is fixed by the playbook above — no automated email sequence applies.
          </p>
        )
      ) : (
        <p className="mt-6 text-xs text-gray-500">
          Connect Stripe in Settings to act on this from LeakMap.
        </p>
      )}
    </div>
  );
}
