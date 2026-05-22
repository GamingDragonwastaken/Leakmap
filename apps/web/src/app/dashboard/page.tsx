import { auth } from "@/auth";
import { SiteHeader } from "@/components/site-header";
import { getLeakMapForUser } from "@/lib/leak-data";
import { prisma } from "@leakmap/db";
import { redirect } from "next/navigation";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { snapshot, source } = await getLeakMapForUser(session.user.id);
  const connection = await prisma.stripeConnection.findUnique({
    where: { userId: session.user.id },
  });

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-semibold text-white">Revenue Leak Map</h1>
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
          />
        </div>
      </main>
    </>
  );
}
