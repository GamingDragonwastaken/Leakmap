import { auth } from "@/auth";
import { getStripeConnectAuthUrl, isStripeConfigured } from "@/lib/stripe";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured on this deployment" },
      { status: 503 },
    );
  }

  const url = getStripeConnectAuthUrl(session.user.id);
  return NextResponse.redirect(url);
}
