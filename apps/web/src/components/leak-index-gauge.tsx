"use client";

import { motion, useReducedMotion } from "framer-motion";
import { leakIndexBand } from "@leakmap/leak-engine";

interface LeakIndexGaugeProps {
  score: number;
  totalLeakMonthly: number;
  mrrIn: number;
  compact?: boolean;
}

const BAND_LABEL: Record<string, string> = {
  healthy: "Healthy",
  elevated: "Elevated",
  high: "High",
  critical: "Critical",
};

// Bands from docs/leak-index.md — color must agree with engine's leakIndexBand
function bandColor(score: number): string {
  if (score >= 70) return "var(--color-coral)";
  if (score >= 25) return "var(--color-amber)";
  return "var(--color-mint)";
}

export function LeakIndexGauge({
  score,
  totalLeakMonthly,
  mrrIn,
  compact = false,
}: LeakIndexGaugeProps) {
  const reduceMotion = useReducedMotion();
  const color = bandColor(score);
  const band = BAND_LABEL[leakIndexBand(score)];

  // Semicircular arc, radius 84, stroke 14: half-circumference ≈ 263.9
  const R = 84;
  const STROKE = 14;
  const halfCirc = Math.PI * R;
  const target = halfCirc * (1 - Math.min(Math.max(score, 0), 100) / 100);
  const size = compact ? 150 : 200;

  return (
    <div className={`flex items-center ${compact ? "gap-5" : "gap-8"}`}>
      <div className="relative" style={{ width: size, height: size / 2 + STROKE }}>
        <svg
          viewBox={`0 0 ${2 * (R + STROKE)} ${R + STROKE * 2}`}
          className="w-full"
          role="img"
          aria-label={`Leak Index ${score} out of 100 — ${band}`}
        >
          <path
            d={`M ${STROKE} ${R + STROKE} A ${R} ${R} 0 0 1 ${2 * R + STROKE} ${R + STROKE}`}
            fill="none"
            stroke="#1f2937"
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
          <motion.path
            d={`M ${STROKE} ${R + STROKE} A ${R} ${R} 0 0 1 ${2 * R + STROKE} ${R + STROKE}`}
            fill="none"
            stroke={color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={halfCirc}
            initial={reduceMotion ? { strokeDashoffset: target } : { strokeDashoffset: halfCirc }}
            animate={{ strokeDashoffset: target }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 text-center">
          <p
            className={`font-semibold tabular-nums text-white ${compact ? "text-3xl" : "text-5xl"}`}
          >
            {score}
          </p>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-widest text-gray-500">Leak Index</p>
        <p className={`mt-1 font-semibold ${compact ? "text-base" : "text-xl"}`} style={{ color }}>
          {band}
        </p>
        <p className={`mt-2 text-gray-400 ${compact ? "text-xs" : "text-sm"}`}>
          <span className="font-medium text-white tabular-nums">
            ${totalLeakMonthly.toLocaleString()}
          </span>
          /mo leaking
        </p>
        <p className={`text-gray-500 ${compact ? "text-xs" : "text-sm"}`}>
          on ${mrrIn.toLocaleString()} MRR in
        </p>
      </div>
    </div>
  );
}
