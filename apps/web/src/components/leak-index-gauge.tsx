"use client";

import { motion } from "framer-motion";

interface LeakIndexGaugeProps {
  score: number;
  totalLeakMonthly: number;
  mrrIn: number;
  compact?: boolean;
}

export function LeakIndexGauge({
  score,
  totalLeakMonthly,
  mrrIn,
  compact = false,
}: LeakIndexGaugeProps) {
  const color =
    score >= 75 ? "var(--color-coral)" : score >= 50 ? "var(--color-amber)" : "var(--color-mint)";

  return (
    <div className={compact ? "space-y-2" : "space-y-4"}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-500">Leak Index</p>
          <motion.p
            className="text-5xl font-semibold tabular-nums text-white"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {score}
          </motion.p>
        </div>
        <div className="text-right text-sm text-gray-400">
          <p>
            <span className="text-white font-medium">${totalLeakMonthly.toLocaleString()}</span>
            /mo leaking
          </p>
          <p>on ${mrrIn.toLocaleString()} MRR in</p>
        </div>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-800">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
