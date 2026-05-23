import Link from "next/link";
import { getDemoLeakMapSnapshot } from "@leakmap/leak-engine";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LeakIndexGauge } from "@/components/leak-index-gauge";
import { LeakMapViz } from "@/components/leak-map-viz";
import { RoiCalculator } from "@/components/roi-calculator";
import { WaitlistForm } from "@/components/waitlist-form";
import { ComparisonTable } from "@/components/comparison-table";
import { FaqSection } from "@/components/faq-section";

export default function HomePage() {
  const demo = getDemoLeakMapSnapshot();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-[var(--color-panel-border)] bg-grid">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              background:
                "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(56,189,248,0.25), transparent)",
            }}
          />
          <div className="relative mx-auto max-w-6xl px-4 py-20 lg:py-28">
            <p className="text-sm font-medium uppercase tracking-widest text-sky-400">
              Revenue forensics for Stripe SaaS
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-white lg:text-6xl">
              See exactly where your subscription revenue{" "}
              <span className="bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">
                leaks
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-gray-400 leading-relaxed">
              LeakMap turns Stripe data into a Revenue Leak Map and Leak Index — so founders
              fix dollars, not dashboards.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/demo"
                className="rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-500 transition-colors shadow-lg shadow-sky-900/30"
              >
                Watch your leaks — live demo
              </Link>
              <Link
                href="/login"
                className="rounded-lg border border-gray-600 px-6 py-3 text-sm font-medium text-gray-200 hover:border-gray-500 transition-colors"
              >
                Open dashboard
              </Link>
              <Link
                href="/sale"
                className="rounded-lg px-6 py-3 text-sm font-medium text-gray-400 hover:text-white transition-colors"
              >
                Acquisition memo
              </Link>
            </div>
            <div className="mt-16 max-w-md">
              <LeakIndexGauge
                score={demo.leakIndex}
                totalLeakMonthly={demo.totalLeakMonthly}
                mrrIn={demo.mrrIn}
                compact
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="text-2xl font-semibold text-white">Preview: Revenue Leak Map</h2>
              <p className="mt-2 text-gray-400">
                Sample workspace — sign in and connect Stripe for your live map.
              </p>
              <div className="mt-8">
                <LeakMapViz snapshot={demo} />
              </div>
            </div>
            <RoiCalculator />
          </div>
        </section>

        <section className="border-t border-[var(--color-panel-border)] py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-2xl font-semibold text-white">Why LeakMap</h2>
            <p className="mt-2 max-w-2xl text-gray-400">
              Stripe retries failed payments. LeakMap shows every leak type in one place.
            </p>
            <div className="mt-10">
              <ComparisonTable />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-16 lg:py-20">
          <h2 className="text-2xl font-semibold text-white text-center">Questions</h2>
          <div className="mt-10">
            <FaqSection />
          </div>
        </section>

        <section className="border-t border-[var(--color-panel-border)] bg-[var(--color-panel)]/30 py-16">
          <div className="mx-auto max-w-6xl px-4">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div>
                <h2 className="text-xl font-semibold text-white">Built to sell or to ship</h2>
                <p className="mt-3 text-sm text-gray-400 leading-relaxed">
                  Production monorepo, rules-based leak engine, auth, Stripe hooks, acquisition
                  data room, and agent handoff docs — ready for portfolio and transfer.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-300">Early access waitlist</h3>
                <div className="mt-4">
                  <WaitlistForm />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
