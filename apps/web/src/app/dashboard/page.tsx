import { auth } from "@/auth";
import { SiteHeader } from "@/components/site-header";
import { getLeakMapForUser, getLeakTrendForUser } from "@/lib/leak-data";
import { getDemoLeakTrend } from "@leakmap/leak-engine";
import { prisma } from "@leakmap/db";
import { redirect } from "next/navigation";
import { SourceBadge } from "@/components/source-badge";
import { SiteFooter } from "@/components/site-footer";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { snapshot, source } = await getLeakMapForUser(session.user.id);
  const connection = await prisma.stripeConnection.findUnique({
    where: { userId: session.user.id },
  });
  const realTrend = await getLeakTrendForUser(session.user.id);
  // Real history once ≥2 syncs exist; demo curve while the workspace is in demo mode.
  const trendIsDemo = source === "demo";
  const trend = trendIsDemo ? getDemoLeakTrend() : realTrend;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold text-white">Revenue Leak Map</h1>
          <SourceBadge source={source} />
        </div>
        <p className="mt-2 text-gray-400">
          {connection?.lastSyncAt
            ? `Last synced ${connection.lastSyncAt.toLocaleString()}`
            : "Your subscription revenue forensics"}
        </p>
        <div className="mt-10">
          <DashboardClient
            snapshot={snapshot}
            source={source}
            hasStripe={Boolean(connection)}
            trend={trend}
            trendIsDemo={trendIsDemo}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
