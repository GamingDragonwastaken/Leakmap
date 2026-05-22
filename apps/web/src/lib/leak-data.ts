import { getDemoLeakMapSnapshot, type LeakMapSnapshot } from "@leakmap/leak-engine";
import { prisma } from "@leakmap/db";
import type { LeakNode } from "@leakmap/leak-engine";

export async function getLeakMapForUser(userId: string): Promise<{
  snapshot: LeakMapSnapshot;
  source: "demo" | "stripe" | "cached";
  connectionId?: string;
}> {
  const connection = await prisma.stripeConnection.findUnique({
    where: { userId },
    include: {
      leakSnapshots: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!connection) {
    return { snapshot: getDemoLeakMapSnapshot(), source: "demo" };
  }

  const latest = connection.leakSnapshots[0];
  if (latest) {
    return {
      snapshot: {
        mrrIn: latest.mrrCents / 100,
        totalLeakMonthly: latest.totalLeakCents / 100,
        leakIndex: latest.leakIndex,
        nodes: JSON.parse(latest.nodesJson) as LeakNode[],
      },
      source: "cached",
      connectionId: connection.id,
    };
  }

  return { snapshot: getDemoLeakMapSnapshot(), source: "demo", connectionId: connection.id };
}

export async function persistLeakSnapshot(
  connectionId: string,
  snapshot: LeakMapSnapshot,
): Promise<void> {
  await prisma.leakSnapshot.create({
    data: {
      connectionId,
      mrrCents: Math.round(snapshot.mrrIn * 100),
      totalLeakCents: Math.round(snapshot.totalLeakMonthly * 100),
      leakIndex: snapshot.leakIndex,
      nodesJson: JSON.stringify(snapshot.nodes),
    },
  });
}
