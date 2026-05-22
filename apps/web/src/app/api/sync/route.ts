import { auth } from "@/auth";
import { getStripe } from "@/lib/stripe";
import { syncLeakSnapshot } from "@/lib/stripe-sync";
import { persistLeakSnapshot } from "@/lib/leak-data";
import { prisma } from "@leakmap/db";
import { NextResponse } from "next/server";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const connection = await prisma.stripeConnection.findUnique({
    where: { userId: session.user.id },
  });

  if (!connection) {
    return NextResponse.json({ error: "No Stripe connection" }, { status: 400 });
  }

  try {
    const stripe = getStripe();
    const snapshot = await syncLeakSnapshot(stripe, connection.stripeAccountId);
    await persistLeakSnapshot(connection.id, snapshot);
    await prisma.stripeConnection.update({
      where: { id: connection.id },
      data: { lastSyncAt: new Date() },
    });

    return NextResponse.json({ ok: true, leakIndex: snapshot.leakIndex });
  } catch (e) {
    console.error("Sync error", e);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
