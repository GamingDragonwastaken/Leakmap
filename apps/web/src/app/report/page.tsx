import { auth } from "@/auth";
import { getLeakMapForUser } from "@/lib/leak-data";
import { getUserPlan } from "@/lib/plan";
import { formatUsd } from "@/lib/format";
import { leakIndexBand } from "@leakmap/leak-engine";
import Link from "next/link";
import { redirect } from "next/navigation";

const BAND_LABEL: Record<string, string> = {
  healthy: "Healthy",
  elevated: "Elevated",
  high: "High",
  critical: "Critical",
};

const BAND_COLOR: Record<string, string> = {
  healthy: "#059669",
  elevated: "#d97706",
  high: "#d97706",
  critical: "#e11d48",
};

export default async function ReportPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { snapshot, source } = await getLeakMapForUser(session.user.id);

  // Demo workspaces see the full report (the demo is the pitch).
  // Live workspaces export on Pro.
  if (source !== "demo") {
    const plan = await getUserPlan(session.user.id);
    if (plan !== "pro") {
      return (
        <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-4 py-12 text-center">
          <h1 className="text-2xl font-semibold text-white">Report export is a Pro feature</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-400">
            The branded, print-ready leak report for your live Stripe workspace — built to
            forward to a co-founder or CFO — comes with LeakMap Pro ($39/mo).
          </p>
          <Link
            href="/settings"
            className="mt-6 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-500"
          >
            Upgrade in Settings
          </Link>
          <Link href="/dashboard" className="mt-3 text-sm text-gray-500 hover:text-gray-300">
            Back to dashboard
          </Link>
        </div>
      );
    }
  }

  const generated = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const band = leakIndexBand(snapshot.leakIndex);
  const retained = Math.max(snapshot.mrrIn - snapshot.totalLeakMonthly, 0);
  const leakPct =
    snapshot.mrrIn > 0 ? ((snapshot.totalLeakMonthly / snapshot.mrrIn) * 100).toFixed(1) : "0";

  return (
    <div className="report-print mx-auto max-w-3xl bg-white px-8 py-10 text-gray-900 min-h-screen">
      <p className="no-print mb-8 rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-600">
        Press Ctrl+P (Cmd+P) and choose &ldquo;Save as PDF&rdquo;. This view is print-optimized.
      </p>

      {/* Brand header */}
      <header className="flex items-center justify-between border-b-2 border-gray-900 pb-5">
        <div className="flex items-center gap-3">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white"
            style={{ background: "linear-gradient(135deg, #0284c7, #059669)" }}
          >
            L
          </span>
          <div>
            <p className="text-lg font-bold leading-tight">LeakMap</p>
            <p className="text-xs text-gray-500">Revenue Leak Report</p>
          </div>
        </div>
        <div className="text-right text-xs text-gray-500">
          <p>Generated {generated}</p>
          <p>{source === "demo" ? "Sample workspace data" : "Live Stripe data"}</p>
        </div>
      </header>

      {/* Headline metrics */}
      <section className="mt-8 grid grid-cols-4 gap-6">
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500">Leak Index</p>
          <p className="mt-1 text-4xl font-bold tabular-nums" style={{ color: BAND_COLOR[band] }}>
            {snapshot.leakIndex}
          </p>
          <p className="text-sm font-medium" style={{ color: BAND_COLOR[band] }}>
            {BAND_LABEL[band]}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500">MRR in</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{formatUsd(snapshot.mrrIn)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500">Leaking</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-rose-600">
            −{formatUsd(snapshot.totalLeakMonthly)}/mo
          </p>
          <p className="text-xs text-gray-500">{leakPct}% of MRR</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500">Retained</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-emerald-700">
            {formatUsd(retained)}/mo
          </p>
        </div>
      </section>

      {/* Leak table */}
      <section className="mt-10">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-700">
          Leak breakdown
        </h2>
        <table className="mt-3 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-gray-300 text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="py-2 pr-2">Leak type</th>
              <th className="py-2 pr-2 text-right">Monthly $</th>
              <th className="py-2 pr-2 text-right">Affected</th>
              <th className="py-2 pr-2">Severity</th>
              <th className="py-2 pr-2">Basis</th>
              <th className="py-2">Recommended fix</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.nodes.map((n) => (
              <tr key={n.id} className="border-b border-gray-200 align-top">
                <td className="py-2.5 pr-2 font-medium">{n.label}</td>
                <td className="py-2.5 pr-2 text-right tabular-nums">
                  {formatUsd(n.amountMonthly)}
                </td>
                <td className="py-2.5 pr-2 text-right tabular-nums">{n.customerCount}</td>
                <td className="py-2.5 pr-2 capitalize">{n.severity}</td>
                <td className="py-2.5 pr-2 capitalize text-gray-600">{n.basis}</td>
                <td className="py-2.5 text-gray-600">{n.fixHint}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-300 font-semibold">
              <td className="py-2.5 pr-2">Total</td>
              <td className="py-2.5 pr-2 text-right tabular-nums text-rose-600">
                {formatUsd(snapshot.totalLeakMonthly)}
              </td>
              <td colSpan={4} />
            </tr>
          </tfoot>
        </table>
      </section>

      {/* Top affected per node */}
      {snapshot.nodes.some((n) => n.items && n.items.length > 0) && (
        <section className="mt-10">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-700">
            Largest affected accounts
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-x-8 gap-y-5">
            {snapshot.nodes
              .filter((n) => n.items && n.items.length > 0)
              .map((n) => (
                <div key={n.id}>
                  <p className="text-xs font-semibold text-gray-700">{n.label}</p>
                  <ul className="mt-1 space-y-0.5 text-xs text-gray-600">
                    {(n.items ?? []).slice(0, 5).map((item) => (
                      <li key={item.id} className="flex justify-between gap-3">
                        <span className="truncate">{item.label}</span>
                        <span className="shrink-0 tabular-nums">
                          {formatUsd(item.amountMonthly)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Methodology */}
      <section className="mt-10 border-t border-gray-200 pt-5 text-xs leading-relaxed text-gray-500">
        <p className="font-semibold text-gray-600">Methodology</p>
        <p className="mt-1">
          Every dollar is traced to a Stripe object: open invoices in retry (failed renewals),
          unpaid invoices past due, subscriptions whose card expires within 30 days (projected),
          trials canceled in the last 30 days, active discounts, and subscriptions canceled by
          payment failure. Amounts labeled <em>projected</em> are forward-looking renewal value
          at risk, not collected losses. Leak Index bands per the published specification.
        </p>
        <p className="mt-3">
          Decision support only — not legal or financial advice. © {new Date().getFullYear()}{" "}
          LeakMap.
        </p>
      </section>
    </div>
  );
}
