import { prisma } from "@leakmap/db";

export type Plan = "free" | "pro";

/**
 * Plan gates (the feature matrix the $39/mo actually buys):
 * - free: dashboard, live Stripe sync, leak map, trend
 * - pro:  exportable report + automated recovery sequences
 * Demo workspaces (no Stripe connection) see everything — the demo IS the pitch.
 */
export async function getUserPlan(userId: string): Promise<Plan> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
    select: { plan: true, status: true },
  });
  if (subscription?.plan === "pro" && subscription.status === "active") return "pro";
  return "free";
}
