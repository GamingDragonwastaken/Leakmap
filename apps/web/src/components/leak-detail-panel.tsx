"use client";

import type { LeakNode } from "@leakmap/leak-engine";
import { formatUsd } from "@/lib/format";
import { useState } from "react";

interface LeakDetailPanelProps {
  node: LeakNode | null;
  canAct?: boolean;
  connectionId?: string;
}

export function LeakDetailPanel({ node, canAct = false }: LeakDetailPanelProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!node) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-700 p-8 text-center text-sm text-gray-500">
        Select a leak branch to see the fix playbook.
      </div>
    );
  }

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
      <h3 className="mt-1 text-xl font-semibold text-white">{node.label}</h3>
      <p className="mt-3 text-3xl font-semibold tabular-nums text-rose-300">
        {formatUsd(node.amountMonthly)}
        <span className="text-base font-normal text-gray-500">/mo at risk</span>
      </p>
      <p className="mt-4 text-sm leading-relaxed text-gray-300">{node.fixHint}</p>
      {canAct ? (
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
          Connect Stripe in Settings to enable automated recovery sequences.
        </p>
      )}
    </div>
  );
}
