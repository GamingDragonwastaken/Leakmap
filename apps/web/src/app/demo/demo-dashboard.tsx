"use client";

import { useState } from "react";
import { getDemoLeakMapSnapshot, getDemoLeakTrend } from "@leakmap/leak-engine";
import { LeakIndexGauge } from "@/components/leak-index-gauge";
import { LeakFlow } from "@/components/leak-flow";
import { LeakDetailPanel } from "@/components/leak-detail-panel";
import { LeakTrend } from "@/components/leak-trend";

export function DemoDashboard() {
  const snapshot = getDemoLeakMapSnapshot();
  const trend = getDemoLeakTrend();
  const [selectedId, setSelectedId] = useState<string | null>(snapshot.nodes[0]?.id ?? null);
  const selected = snapshot.nodes.find((n) => n.id === selectedId) ?? null;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-200">
        <strong>Demo mode</strong> — sample Stripe workspace. No account required.
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-5">
        <div className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6 lg:col-span-2">
          <LeakIndexGauge
            score={snapshot.leakIndex}
            totalLeakMonthly={snapshot.totalLeakMonthly}
            mrrIn={snapshot.mrrIn}
          />
        </div>
        <div className="lg:col-span-3">
          <LeakTrend points={trend} demo />
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <LeakFlow snapshot={snapshot} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
        <div className="lg:col-span-2">
          <LeakDetailPanel node={selected} />
        </div>
      </div>
    </div>
  );
}
