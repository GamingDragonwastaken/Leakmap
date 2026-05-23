import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DemoDashboard } from "./demo-dashboard";

export default function DemoPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex-1 max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-semibold text-white">Revenue Leak Map</h1>
        <p className="mt-2 text-gray-400">
          Interactive demo — the signature experience for founders and acquirers.
        </p>
        <div className="mt-10">
          <DemoDashboard />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
