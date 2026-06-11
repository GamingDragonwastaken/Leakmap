const ROWS = [
  { feature: "Unified leak map (6 sources)", leakmap: true, stripe: false, dunning: false },
  { feature: "Leak Index (0–100)", leakmap: true, stripe: false, dunning: false },
  { feature: "Per-customer drill-down per leak", leakmap: true, stripe: "partial", dunning: false },
  { feature: "Measured vs projected labeling", leakmap: true, stripe: false, dunning: false },
  { feature: "Per-leak fix playbooks", leakmap: true, stripe: false, dunning: "partial" },
  { feature: "Daily recovery email sequences", leakmap: true, stripe: "partial", dunning: true },
  { feature: "Exportable CFO report", leakmap: true, stripe: false, dunning: false },
] as const;

function Cell({ value }: { value: boolean | "partial" }) {
  if (value === true) return <span className="text-emerald-400">Yes</span>;
  if (value === "partial") return <span className="text-amber-300">Partial</span>;
  return <span className="text-gray-600">—</span>;
}

export function ComparisonTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--color-panel-border)]">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr className="border-b border-gray-800 bg-gray-900/80">
            <th className="px-4 py-3 font-medium text-gray-400">Capability</th>
            <th className="px-4 py-3 font-medium text-sky-300">LeakMap</th>
            <th className="px-4 py-3 font-medium text-gray-400">Stripe alone</th>
            <th className="px-4 py-3 font-medium text-gray-400">Dunning tools</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.feature} className="border-b border-gray-800/80">
              <td className="px-4 py-3 text-gray-200">{row.feature}</td>
              <td className="px-4 py-3">
                <Cell value={row.leakmap} />
              </td>
              <td className="px-4 py-3">
                <Cell value={row.stripe} />
              </td>
              <td className="px-4 py-3">
                <Cell value={row.dunning} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
