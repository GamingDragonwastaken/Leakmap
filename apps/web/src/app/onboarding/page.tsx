import { auth } from "@/auth";
import { SiteHeader } from "@/components/site-header";
import { isStripeConfigured } from "@/lib/stripe";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-3xl font-semibold text-white">Connect Stripe</h1>
        <p className="mt-4 text-gray-400">
          LeakMap reads subscription billing data to build your Revenue Leak Map. Takes about 60
          seconds.
        </p>
        {isStripeConfigured() ? (
          <a
            href="/api/stripe/connect"
            className="mt-8 inline-block rounded-lg bg-sky-600 px-8 py-3 font-medium text-white hover:bg-sky-500"
          >
            Connect Stripe account
          </a>
        ) : (
          <p className="mt-8 text-sm text-amber-300">
            Stripe not configured — explore the{" "}
            <Link href="/demo" className="underline">
              live demo
            </Link>{" "}
            or dashboard with sample data.
          </p>
        )}
        <Link href="/dashboard" className="mt-6 block text-sm text-gray-500 hover:text-gray-300">
          Skip for now
        </Link>
      </main>
    </>
  );
}
