import { auth } from "@/auth";
import { getStripe } from "@/lib/stripe";
import { syncLeakSnapshot } from "@/lib/stripe-sync";
import { persistLeakSnapshot } from "@/lib/leak-data";
import { encryptSecret } from "@/lib/crypto";
import { prisma } from "@leakmap/db";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(new URL("/settings?stripe=error", request.url));
  }

  if (state !== session.user.id) {
    return NextResponse.redirect(new URL("/settings?stripe=invalid_state", request.url));
  }

  try {
    const stripe = getStripe();
    const token = await stripe.oauth.token({
      grant_type: "authorization_code",
      code,
    });

    if (!token.stripe_user_id || !token.access_token) {
      throw new Error("Incomplete Stripe OAuth response");
    }

    // Tokens encrypted at rest when ENCRYPTION_KEY is set (see lib/crypto.ts).
    // Day-to-day API calls use the platform key + stripeAccount header, so the
    // stored token is only needed for deauthorization and future direct calls.
    const accessToken = encryptSecret(token.access_token);
    const refreshToken = token.refresh_token ? encryptSecret(token.refresh_token) : null;

    const connection = await prisma.stripeConnection.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        stripeAccountId: token.stripe_user_id,
        accessToken,
        refreshToken,
        scope: token.scope ?? null,
        livemode: Boolean(token.livemode),
      },
      update: {
        stripeAccountId: token.stripe_user_id,
        accessToken,
        refreshToken,
        scope: token.scope ?? null,
        livemode: Boolean(token.livemode),
      },
    });

    const snapshot = await syncLeakSnapshot(stripe, connection.stripeAccountId);
    await persistLeakSnapshot(connection.id, snapshot);
    await prisma.stripeConnection.update({
      where: { id: connection.id },
      data: { lastSyncAt: new Date() },
    });

    const categories = [
      "failed_renewal",
      "past_due",
      "expiring_card",
      "canceled_trial",
      "discount_bleed",
      "involuntary_spike",
    ];
    for (const category of categories) {
      await prisma.recoveryConfig.upsert({
        where: {
          connectionId_category: {
            connectionId: connection.id,
            category,
          },
        },
        create: { connectionId: connection.id, category, enabled: false },
        update: {},
      });
    }

    return NextResponse.redirect(new URL("/dashboard?connected=1", request.url));
  } catch (e) {
    console.error("Stripe callback error", e);
    return NextResponse.redirect(new URL("/settings?stripe=error", request.url));
  }
}
