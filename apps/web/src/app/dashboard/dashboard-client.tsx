"use client";

import { useState } from "react";
import type { LeakMapSnapshot } from "@leakmap/leak-engine";
import { LeakIndexGauge } from "@/components/leak-index-gauge";
import { LeakMapViz } from "@/components/leak-map-viz";
import { LeakDetailPanel } from "@/components/leak-detail-panel";

interface DashboardClientProps {
  snapshot: LeakMapSnapshot;
  source: "demo" | "stripe" | "cached";
  hasStripe: boolean;
}

export function DashboardClient({ snapshot, source, hasStripe }: DashboardClientProps) {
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
      {hasStripe && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={resync}
            disabled={syncing}
            className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-200 hover:border-gray-500 disabled:opacity-50"
          >
            {syncing ? "Syncing…" : "Refresh from Stripe"}
          </button>
        </div>
      )}
      <LeakIndexGauge
        score={snapshot.leakIndex}
        totalLeakMonthly={snapshot.totalLeakMonthly}
        mrrIn={snapshot.mrrIn}
      />
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <LeakMapViz snapshot={snapshot} selectedId={selectedId} onSelect={setSelectedId} />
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
