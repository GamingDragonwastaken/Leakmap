import { auth } from "@/auth";
import { SiteHeader } from "@/components/site-header";
import { isPlatformBillingConfigured } from "@/lib/billing";
import { isStripeConfigured } from "@/lib/stripe";
import { prisma } from "@leakmap/db";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SettingsClient } from "./settings-client";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const params = await searchParams;
  const connection = await prisma.stripeConnection.findUnique({
    where: { userId: session.user.id },
  });
  const subscription = await prisma.subscription.findUnique({
    where: { userId: session.user.id },
  });
  const recoveryConfigs = connection
    ? await prisma.recoveryConfig.findMany({ where: { connectionId: connection.id } })
    : [];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex-1 max-w-2xl px-4 py-12">
        <h1 className="text-3xl font-semibold text-white">Settings</h1>
        <SettingsClient
          stripeConfigured={isStripeConfigured()}
          billingConfigured={isPlatformBillingConfigured()}
          connected={Boolean(connection)}
          stripeAccountId={connection?.stripeAccountId}
          plan={subscription?.plan ?? "free"}
          recoveryConfigs={recoveryConfigs.map((c) => ({
            category: c.category,
            enabled: c.enabled,
            emailsSent: c.emailsSent,
          }))}
          flash={params.stripe ?? params.billing}
        />
      </main>
      <SiteFooter />
    </>
  );
}
