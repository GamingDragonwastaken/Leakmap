"use client";

import { useState } from "react";
import type { LeakMapSnapshot } from "@leakmap/leak-engine";
import { LeakIndexGauge } from "@/components/leak-index-gauge";
import { LeakFlow } from "@/components/leak-flow";
import { LeakDetailPanel } from "@/components/leak-detail-panel";
import { LeakTrend, type TrendPoint } from "@/components/leak-trend";

interface DashboardClientProps {
  snapshot: LeakMapSnapshot;
  source: "demo" | "stripe" | "cached";
  hasStripe: boolean;
  trend: TrendPoint[];
  trendIsDemo: boolean;
}

export function DashboardClient({
  snapshot,
  source,
  hasStripe,
  trend,
  trendIsDemo,
}: DashboardClientProps) {
  const [selectedId, setSelectedId] = useState<string | null>(snapshot.nodes[0]?.id ?? null);
  const [syncing, setSyncing] = useState(false);
  const selected = snapshot.nodes.find((n) => n.id === selectedId) ?? null;

  async function resync() {
    setSyncing(true);
    await fetch("/api/sync", { method: "POST" });
    setSyncing(false);
    window.location.reload();
  }

  return (
    <div className="space-y-8">
      {source === "demo" && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Showing demo data —{" "}
          <a href="/settings" className="underline text-amber-200">
            connect Stripe
          </a>{" "}
          for your live Revenue Leak Map.
        </div>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-5">
        <div className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6 lg:col-span-2">
          <LeakIndexGauge
            score={snapshot.leakIndex}
            totalLeakMonthly={snapshot.totalLeakMonthly}
            mrrIn={snapshot.mrrIn}
          />
          {hasStripe && (
            <button
              type="button"
              onClick={resync}
              disabled={syncing}
              className="mt-6 w-full rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-200 hover:border-gray-500 disabled:opacity-50"
            >
              {syncing ? "Syncing…" : "Refresh from Stripe"}
            </button>
          )}
        </div>
        <div className="lg:col-span-3">
          <LeakTrend points={trend} demo={trendIsDemo} />
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <LeakFlow snapshot={snapshot} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
        <div className="lg:col-span-2">
          <LeakDetailPanel node={selected} canAct={hasStripe} />
        </div>
      </div>

      <div className="flex gap-4">
        <a
          href="/report"
          className="rounded-lg bg-gray-800 px-4 py-2 text-sm text-gray-200 hover:bg-gray-700"
        >
          Export report (print/PDF)
        </a>
      </div>
    </div>
  );
}
