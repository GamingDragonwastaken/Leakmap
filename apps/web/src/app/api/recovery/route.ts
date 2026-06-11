import { auth } from "@/auth";
import { sendRecoveryEmail } from "@/lib/email";
import { getUserPlan } from "@/lib/plan";
import { prisma } from "@leakmap/db";
import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  category: z.string(),
  enabled: z.boolean(),
  testEmail: z.string().email().optional(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const connection = await prisma.stripeConnection.findUnique({
    where: { userId: session.user.id },
  });
  if (!connection) {
    return NextResponse.json({ error: "Connect Stripe first" }, { status: 400 });
  }

  const plan = await getUserPlan(session.user.id);
  if (plan !== "pro") {
    return NextResponse.json(
      { error: "Automated recovery sequences are a Pro feature — upgrade in Settings" },
      { status: 402 },
    );
  }

  const { category, enabled, testEmail } = parsed.data;

  const config = await prisma.recoveryConfig.upsert({
    where: {
      connectionId_category: { connectionId: connection.id, category },
    },
    create: { connectionId: connection.id, category, enabled },
    update: { enabled },
  });

  if (enabled && testEmail) {
    const result = await sendRecoveryEmail(testEmail, category);
    if (result.sent) {
      await prisma.recoveryConfig.update({
        where: { id: config.id },
        data: { emailsSent: { increment: 1 } },
      });
    }
    return NextResponse.json({ ok: true, email: result });
  }

  return NextResponse.json({ ok: true, enabled: config.enabled });
}
