/**
 * Daily recovery run (Vercel cron, 09:00 UTC — see apps/web/vercel.json).
 *
 * For every connection with enabled recovery sequences: re-sync leak data,
 * email the affected customers for sequenced categories, and record each
 * send in RecoveryAction. A customer gets at most one email per category
 * per 7 days. Without RESEND_API_KEY every send is a logged dry-run, so the
 * whole pipeline is testable at $0.
 */
import { getStripe } from "@/lib/stripe";
import { syncLeakSnapshot } from "@/lib/stripe-sync";
import { persistLeakSnapshot } from "@/lib/leak-data";
import { sendRecoveryEmail } from "@/lib/email";
import { prisma } from "@leakmap/db";
import { NextResponse } from "next/server";

/** Categories with an email template behind them (must match lib/email.ts). */
const SEQUENCED_CATEGORIES = new Set(["failed_renewal", "past_due", "expiring_card"]);
const DEDUPE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
/** Safety valve per run, across all connections. */
const MAX_SENDS_PER_RUN = 50;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET not configured" }, { status: 503 });
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const enabledConfigs = await prisma.recoveryConfig.findMany({
    where: { enabled: true, category: { in: [...SEQUENCED_CATEGORIES] } },
    include: { connection: true },
  });

  const byConnection = new Map<string, typeof enabledConfigs>();
  for (const config of enabledConfigs) {
    const list = byConnection.get(config.connectionId) ?? [];
    list.push(config);
    byConnection.set(config.connectionId, list);
  }

  let sent = 0;
  let skipped = 0;
  let failures = 0;
  const dedupeAfter = new Date(Date.now() - DEDUPE_WINDOW_MS);

  for (const [, configs] of byConnection) {
    if (sent >= MAX_SENDS_PER_RUN) break;
    const connection = configs[0].connection;

    let snapshot;
    try {
      const stripe = getStripe();
      snapshot = await syncLeakSnapshot(stripe, connection.stripeAccountId);
      await persistLeakSnapshot(connection.id, snapshot);
      await prisma.stripeConnection.update({
        where: { id: connection.id },
        data: { lastSyncAt: new Date() },
      });
    } catch (e) {
      console.error(`[cron:recovery] sync failed for ${connection.id}`, e);
      failures += 1;
      continue;
    }

    for (const config of configs) {
      const node = snapshot.nodes.find((n) => n.category === config.category);
      if (!node?.items) continue;

      for (const item of node.items) {
        if (sent >= MAX_SENDS_PER_RUN) break;
        // Only items whose label is an email address are contactable.
        if (!item.label.includes("@")) continue;

        const recent = await prisma.recoveryAction.findFirst({
          where: {
            connectionId: connection.id,
            category: config.category,
            target: item.label,
            sentAt: { gte: dedupeAfter },
          },
          select: { id: true },
        });
        if (recent) {
          skipped += 1;
          continue;
        }

        const result = await sendRecoveryEmail(item.label, config.category);
        await prisma.recoveryAction.create({
          data: {
            connectionId: connection.id,
            category: config.category,
            target: item.label,
          },
        });
        if (result.sent) {
          sent += 1;
          await prisma.recoveryConfig.update({
            where: { id: config.id },
            data: { emailsSent: { increment: 1 } },
          });
        } else {
          // Dry-run (no Resend key) still records the action for dedupe,
          // but reports separately so operators can tell the difference.
          skipped += 1;
        }
      }
    }
  }

  return NextResponse.json({
    ok: true,
    connections: byConnection.size,
    sent,
    skipped,
    failures,
  });
}
