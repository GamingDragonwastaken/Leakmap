"use client";

import type { LeakMapSnapshot } from "@leakmap/leak-engine";
import { motion } from "framer-motion";
import { formatUsd } from "@/lib/format";

const SEVERITY_COLOR: Record<string, string> = {
  critical: "var(--color-coral)",
  high: "var(--color-amber)",
  medium: "var(--color-sky)",
  low: "#94a3b8",
};

interface LeakMapVizProps {
  snapshot: LeakMapSnapshot;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

export function LeakMapViz({ snapshot, selectedId, onSelect }: LeakMapVizProps) {
  const maxLeak = Math.max(...snapshot.nodes.map((n) => n.amountMonthly), 1);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-gray-500">MRR in</p>
            <p className="text-2xl font-semibold text-emerald-400 tabular-nums">
              {formatUsd(snapshot.mrrIn)}
            </p>
          </div>
          <motion.div
            className="h-px flex-1 mx-8 bg-gradient-to-r from-emerald-500/60 via-sky-500/40 to-transparent"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            style={{ transformOrigin: "left" }}
          />
          <div className="text-right">
            <p className="text-xs uppercase tracking-widest text-gray-500">Total leak</p>
            <p className="text-2xl font-semibold text-rose-400 tabular-nums">
              −{formatUsd(snapshot.totalLeakMonthly)}
            </p>
          </div>
        </div>

        <div className="grid gap-3">
          {snapshot.nodes.map((node, i) => {
            const widthPct = Math.max(12, (node.amountMonthly / maxLeak) * 100);
            const isSelected = selectedId === node.id;
            const color = SEVERITY_COLOR[node.severity] ?? SEVERITY_COLOR.low;

            return (
              <motion.button
                key={node.id}
                type="button"
                onClick={() => onSelect?.(node.id)}
                className={`group w-full text-left rounded-xl border p-3 transition-colors ${
                  isSelected
                    ? "border-sky-500/60 bg-sky-500/10"
                    : "border-transparent bg-gray-900/50 hover:bg-gray-800/80"
                }`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 * i, duration: 0.35 }}
              >
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-200">{node.label}</span>
                  <span className="tabular-nums text-rose-300 font-medium">
                    −{formatUsd(node.amountMonthly)}/mo
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-800">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${widthPct}%` }}
                    transition={{ delay: 0.15 + i * 0.06, duration: 0.5 }}
                  />
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  {node.customerCount} customers · {node.severity}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
