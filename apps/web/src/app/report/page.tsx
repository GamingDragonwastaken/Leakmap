import { auth } from "@/auth";
import { getLeakMapForUser } from "@/lib/leak-data";
import { formatUsd } from "@/lib/format";
import { redirect } from "next/navigation";

export default async function ReportPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { snapshot } = await getLeakMapForUser(session.user.id);
  const generated = new Date().toLocaleString();

  return (
    <div className="report-print mx-auto max-w-3xl px-4 py-12 text-gray-900 bg-white min-h-screen">
      <p className="print:hidden text-sm text-gray-500 mb-6">
        Use Ctrl+P (Cmd+P) to save as PDF. This view is optimized for print.
      </p>
      <h1 className="text-2xl font-bold">LeakMap — Revenue Leak Report</h1>
      <p className="mt-2 text-sm text-gray-600">Generated {generated}</p>
      <p className="mt-6 text-4xl font-bold">Leak Index: {snapshot.leakIndex}</p>
      <p className="mt-2 text-lg">
        MRR in: {formatUsd(snapshot.mrrIn)} · Total leak:{" "}
        {formatUsd(snapshot.totalLeakMonthly)}/mo
      </p>
      <table className="mt-8 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-gray-300">
            <th className="py-2 text-left">Leak type</th>
            <th className="py-2 text-right">Monthly $</th>
            <th className="py-2 text-right">Customers</th>
            <th className="py-2 text-left">Severity</th>
          </tr>
        </thead>
        <tbody>
          {snapshot.nodes.map((n) => (
            <tr key={n.id} className="border-b border-gray-200">
              <td className="py-2">{n.label}</td>
              <td className="py-2 text-right">{formatUsd(n.amountMonthly)}</td>
              <td className="py-2 text-right">{n.customerCount}</td>
              <td className="py-2">{n.severity}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-12 text-xs text-gray-500">
        Decision support only — not legal or financial advice.
      </p>
    </div>
  );
}
