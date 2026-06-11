"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { formatUsd } from "@/lib/format";

export interface TrendPoint {
  date: string; // ISO yyyy-mm-dd
  leakIndex: number;
  totalLeakMonthly: number;
}

interface LeakTrendProps {
  points: TrendPoint[];
  /** Demo mode renders a "sample history" hint instead of sync guidance. */
  demo?: boolean;
}

const W = 560;
const H = 150;
const PAD_X = 8;
const PAD_TOP = 14;
const PAD_BOTTOM = 22;

export function LeakTrend({ points, demo = false }: LeakTrendProps) {
  const reduceMotion = useReducedMotion();

  const geometry = useMemo(() => {
    if (points.length < 2) return null;
    const xs = (i: number) =>
      PAD_X + (i / (points.length - 1)) * (W - PAD_X * 2);
    const ys = (v: number) =>
      PAD_TOP + (1 - Math.min(Math.max(v, 0), 100) / 100) * (H - PAD_TOP - PAD_BOTTOM);

    const line = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${xs(i).toFixed(1)} ${ys(p.leakIndex).toFixed(1)}`)
      .join(" ");
    const area = `${line} L ${xs(points.length - 1).toFixed(1)} ${H - PAD_BOTTOM} L ${PAD_X} ${
      H - PAD_BOTTOM
    } Z`;
    const last = points[points.length - 1];
    const first = points[0];
    return {
      line,
      area,
      lastX: xs(points.length - 1),
      lastY: ys(last.leakIndex),
      last,
      delta: last.leakIndex - first.leakIndex,
      firstDate: first.date,
      lastDate: last.date,
    };
  }, [points]);

  return (
    <div className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Leak Index trend{demo ? " · sample history" : ""}
        </p>
        {geometry && (
          <p className="text-sm tabular-nums text-gray-400">
            {geometry.delta > 0 ? (
              <span className="text-rose-300">▲ {geometry.delta} since {geometry.firstDate}</span>
            ) : geometry.delta < 0 ? (
              <span className="text-emerald-300">
                ▼ {Math.abs(geometry.delta)} since {geometry.firstDate}
              </span>
            ) : (
              <span>flat since {geometry.firstDate}</span>
            )}
          </p>
        )}
      </div>

      {geometry ? (
        <motion.svg
          viewBox={`0 0 ${W} ${H}`}
          className="mt-3 w-full"
          role="img"
          aria-label={`Leak Index over time, currently ${geometry.last.leakIndex}, ${
            geometry.delta >= 0 ? "up" : "down"
          } ${Math.abs(geometry.delta)} since ${geometry.firstDate}`}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-coral)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--color-coral)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* band guides at 25 / 50 / 70 (engine band thresholds) */}
          {[25, 50, 70].map((band) => {
            const y = PAD_TOP + (1 - band / 100) * (H - PAD_TOP - PAD_BOTTOM);
            return (
              <g key={band}>
                <line
                  x1={PAD_X}
                  x2={W - PAD_X}
                  y1={y}
                  y2={y}
                  stroke="#1f2937"
                  strokeDasharray="3 5"
                />
                <text x={PAD_X} y={y - 3} fontSize="9" className="fill-gray-600">
                  {band}
                </text>
              </g>
            );
          })}
          <path d={geometry.area} fill="url(#trend-fill)" />
          <path
            d={geometry.line}
            fill="none"
            stroke="var(--color-coral)"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx={geometry.lastX} cy={geometry.lastY} r="4" fill="var(--color-coral)" />
          <text
            x={Math.min(geometry.lastX, W - 24)}
            y={geometry.lastY - 9}
            textAnchor="end"
            fontSize="12"
            fontWeight={600}
            className="fill-white"
          >
            {geometry.last.leakIndex}
          </text>
          <text x={PAD_X} y={H - 6} fontSize="9.5" className="fill-gray-600">
            {geometry.firstDate}
          </text>
          <text x={W - PAD_X} y={H - 6} textAnchor="end" fontSize="9.5" className="fill-gray-600">
            {geometry.lastDate} · {formatUsd(geometry.last.totalLeakMonthly)}/mo
          </text>
        </motion.svg>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-gray-700 px-4 py-6 text-center text-sm text-gray-500">
          The trend line appears after two or more syncs. Each Stripe sync (manual or
          webhook-triggered) stores a snapshot here.
        </p>
      )}
    </div>
  );
}
