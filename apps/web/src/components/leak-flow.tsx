"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { LeakMapSnapshot } from "@leakmap/leak-engine";
import { formatUsd } from "@/lib/format";

/**
 * The Revenue Leak Map: an honest Sankey. MRR enters from the left as one
 * band; retained revenue flows through to the top right; each leak peels off
 * as a ribbon whose THICKNESS is linearly proportional to real dollars.
 * Thin ribbons stay thin on purpose — the scale never lies.
 */

const SEVERITY_COLOR: Record<string, string> = {
  critical: "var(--color-coral)",
  high: "var(--color-amber)",
  medium: "var(--color-sky)",
  low: "#94a3b8",
};

const VIEW_W = 760;
const SOURCE_X = 96;
const TARGET_X = 470;
const LABEL_X = 482;
const TOP_PAD = 30;
const SOURCE_H = 232;
const LABEL_ROW_H = 34;
const RETAINED_GAP = 26;
const MIN_RIBBON_PX = 2.5;

interface LeakFlowProps {
  snapshot: LeakMapSnapshot;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

interface Ribbon {
  id: string;
  label: string;
  amountMonthly: number;
  customerCount: number;
  basis: string;
  color: string;
  path: string;
  labelY: number;
  thickness: number;
}

function ribbonPath(sy0: number, sy1: number, ty0: number, ty1: number): string {
  const cx = SOURCE_X + (TARGET_X - SOURCE_X) * 0.5;
  return [
    `M ${SOURCE_X} ${sy0}`,
    `C ${cx} ${sy0}, ${cx} ${ty0}, ${TARGET_X} ${ty0}`,
    `L ${TARGET_X} ${ty1}`,
    `C ${cx} ${ty1}, ${cx} ${sy1}, ${SOURCE_X} ${sy1}`,
    "Z",
  ].join(" ");
}

export function LeakFlow({ snapshot, selectedId, onSelect }: LeakFlowProps) {
  const reduceMotion = useReducedMotion();
  const interactive = Boolean(onSelect);

  const { retainedPath, retained, ribbons, viewH } = useMemo(() => {
    const mrr = Math.max(snapshot.mrrIn, 1);
    const pxPerDollar = SOURCE_H / mrr;
    const retainedAmount = Math.max(snapshot.mrrIn - snapshot.totalLeakMonthly, 0);
    const retainedThickness = Math.max(retainedAmount * pxPerDollar, MIN_RIBBON_PX);

    // Source side: retained on top, then leaks in node order (already amount-desc).
    let sourceY = TOP_PAD;
    const sourceSegments: Array<{ y0: number; y1: number }> = [];
    const retainedSource = { y0: sourceY, y1: sourceY + retainedThickness };
    sourceY = retainedSource.y1;
    for (const node of snapshot.nodes) {
      const t = Math.max(node.amountMonthly * pxPerDollar, MIN_RIBBON_PX);
      sourceSegments.push({ y0: sourceY, y1: sourceY + t });
      sourceY += t;
    }

    // Target side: retained band keeps its thickness; each leak gets a label
    // row (fixed rhythm) with its true-thickness ribbon centered in the row.
    const retainedTarget = { y0: TOP_PAD, y1: TOP_PAD + retainedThickness };
    let rowY = retainedTarget.y1 + RETAINED_GAP;
    const ribbons: Ribbon[] = snapshot.nodes.map((node, i) => {
      const thickness = sourceSegments[i].y1 - sourceSegments[i].y0;
      const rowH = Math.max(LABEL_ROW_H, thickness + 8);
      const ty0 = rowY + (rowH - thickness) / 2;
      const labelY = rowY + rowH / 2;
      rowY += rowH;
      return {
        id: node.id,
        label: node.label,
        amountMonthly: node.amountMonthly,
        customerCount: node.customerCount,
        basis: node.basis,
        color: SEVERITY_COLOR[node.severity] ?? SEVERITY_COLOR.low,
        path: ribbonPath(sourceSegments[i].y0, sourceSegments[i].y1, ty0, ty0 + thickness),
        labelY,
        thickness,
      };
    });

    return {
      retainedPath: ribbonPath(
        retainedSource.y0,
        retainedSource.y1,
        retainedTarget.y0,
        retainedTarget.y1,
      ),
      retained: { amount: retainedAmount, y: (retainedTarget.y0 + retainedTarget.y1) / 2 },
      ribbons,
      viewH: Math.max(rowY, sourceY) + 16,
    };
  }, [snapshot]);

  const dimOthers = interactive && selectedId != null;

  return (
    <div className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-500">Revenue flow</p>
          <p className="mt-1 text-sm text-gray-400">
            Ribbon thickness is proportional to dollars. To scale, never inflated.
          </p>
        </div>
        <p className="text-sm text-gray-400">
          <span className="font-semibold tabular-nums text-rose-300">
            −{formatUsd(snapshot.totalLeakMonthly)}
          </span>
          /mo leaking
        </p>
      </div>

      <motion.svg
        viewBox={`0 0 ${VIEW_W} ${viewH}`}
        className="mt-4 w-full"
        role="img"
        aria-label={`Revenue flow: ${formatUsd(snapshot.mrrIn)} MRR in, ${formatUsd(
          snapshot.totalLeakMonthly,
        )} leaking across ${snapshot.nodes.length} leak types`}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <defs>
          <linearGradient id="leakflow-retained" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-mint)" stopOpacity="0.85" />
            <stop offset="100%" stopColor="var(--color-mint)" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        {/* MRR source trunk */}
        <rect
          x={SOURCE_X - 14}
          y={TOP_PAD - 4}
          width={12}
          height={SOURCE_H + 8}
          rx={6}
          fill="var(--color-mint)"
          opacity={0.9}
        />
        <text
          x={SOURCE_X - 26}
          y={TOP_PAD + SOURCE_H / 2}
          textAnchor="middle"
          transform={`rotate(-90 ${SOURCE_X - 26} ${TOP_PAD + SOURCE_H / 2})`}
          className="fill-gray-400"
          fontSize="11"
          letterSpacing="0.1em"
        >
          MRR IN · {formatUsd(snapshot.mrrIn)}
        </text>

        {/* Retained band */}
        <motion.path
          d={retainedPath}
          fill="url(#leakflow-retained)"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: dimOthers ? 0.45 : 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
        <text
          x={LABEL_X}
          y={retained.y + 4}
          fontSize="13"
          className="fill-emerald-300"
          fontWeight={600}
        >
          Retained {formatUsd(retained.amount)}/mo
        </text>

        {/* Leak ribbons + label rows */}
        {ribbons.map((r, i) => {
          const isSelected = selectedId === r.id;
          const opacity = dimOthers ? (isSelected ? 1 : 0.3) : 0.9;
          return (
            <motion.g
              key={r.id}
              initial={reduceMotion ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: reduceMotion ? 0 : 0.05 * i, ease: "easeOut" }}
              style={interactive ? { pointerEvents: "none" } : undefined}
            >
              <motion.path
                d={r.path}
                fill={r.color}
                animate={{ opacity }}
                transition={{ duration: 0.15, ease: "easeOut" }}
              />
              <circle cx={LABEL_X + 4} cy={r.labelY - 4} r={3.5} fill={r.color} />
              <text
                x={LABEL_X + 14}
                y={r.labelY}
                fontSize="13"
                fontWeight={isSelected ? 600 : 500}
                className={isSelected ? "fill-white" : "fill-gray-300"}
              >
                {r.label}
              </text>
              <text
                x={VIEW_W - 8}
                y={r.labelY}
                textAnchor="end"
                fontSize="13"
                fontWeight={600}
                className="fill-rose-300"
              >
                −{formatUsd(r.amountMonthly)}/mo
              </text>
              <text
                x={LABEL_X + 14}
                y={r.labelY + 13}
                fontSize="10.5"
                className="fill-gray-500"
              >
                {r.customerCount} customer{r.customerCount === 1 ? "" : "s"}
                {r.basis === "projected" ? " · projected" : ""}
              </text>
              {/* The label row rect is the ONLY click target — rows never
                  overlap, unlike ribbon paths which converge at the source. */}
              {interactive && (
                <rect
                  x={SOURCE_X}
                  y={r.labelY - LABEL_ROW_H / 2}
                  width={VIEW_W - SOURCE_X}
                  height={LABEL_ROW_H}
                  fill="transparent"
                  role="button"
                  aria-label={`${r.label}: ${formatUsd(r.amountMonthly)} per month, ${r.customerCount} customers`}
                  onClick={() => onSelect?.(r.id)}
                  style={{ cursor: "pointer", pointerEvents: "all" }}
                />
              )}
            </motion.g>
          );
        })}
      </motion.svg>
    </div>
  );
}
