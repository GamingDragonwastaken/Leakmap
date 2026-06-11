import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function SalePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 prose prose-invert prose-headings:text-white prose-p:text-gray-300">
        <h1 className="text-3xl font-semibold text-white not-prose">Acquisition memo</h1>
        <p className="not-prose text-gray-400 mt-2">
          Public summary for buyers. Full data room lives in the repository under{" "}
          <code className="text-sky-300">docs/data-room/</code>.
        </p>

        <section className="mt-10 space-y-6 not-prose text-gray-300 text-sm leading-relaxed">
          <div className="rounded-xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
            <h2 className="text-lg font-semibold text-white">What is LeakMap?</h2>
            <p className="mt-2">
              A micro-SaaS that connects to Stripe and produces a{" "}
              <strong className="text-white">Revenue Leak Map</strong> plus a proprietary{" "}
              <strong className="text-white">Leak Index</strong> (0–100), with fix actions per leak
              type.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
            <h2 className="text-lg font-semibold text-white">Why acquire?</h2>
            <ul className="mt-2 list-disc pl-5 space-y-2">
              <li>Category-first UI — not another dunning settings page</li>
              <li>Rules-based engine with tests — low AI commoditization risk</li>
              <li>Indie SaaS ICP with obvious ROI calculator on marketing site</li>
              <li>90-day operator playbook + transfer checklist included</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
            <h2 className="text-lg font-semibold text-white">Status</h2>
            <p className="mt-2">
              Working software, pre-revenue: Stripe Connect OAuth, webhook-driven leak sync,
              tested rules engine, recovery email scaffolding, Postgres schema, auth, billing
              unlock via Stripe Payment Link, CI. Production deploy is the remaining step —
              intentionally held until the product is complete.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
            <h2 className="text-lg font-semibold text-white">Valuation bands (honest)</h2>
            <table className="mt-3 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-gray-500">
                  <th className="py-2">Traction</th>
                  <th className="py-2">Indicative ask</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-800">
                  <td className="py-2">Code + demo + data room</td>
                  <td className="py-2">$8K – $20K</td>
                </tr>
                <tr className="border-b border-gray-800">
                  <td className="py-2">+ waitlist / design partner quotes</td>
                  <td className="py-2">$15K – $35K</td>
                </tr>
                <tr>
                  <td className="py-2">+ $500–$2K MRR</td>
                  <td className="py-2">$30K – $80K</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <p className="not-prose mt-10">
          <Link href="/demo" className="text-sky-400 hover:text-sky-300">
            → Try the live demo
          </Link>
        </p>
      </main>
    </>
  );
}
