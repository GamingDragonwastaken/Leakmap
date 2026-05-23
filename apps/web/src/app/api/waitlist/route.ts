import { prisma } from "@leakmap/db";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { hasDatabase } from "@/lib/env";

const schema = z.object({ email: z.string().email() });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  const limited = rateLimit(`waitlist:${ip}`, 5, 60_000);
  if (!limited.ok) {
    return jsonError("Too many requests", 429);
  }

  if (!hasDatabase()) {
    return jsonError("Database not configured", 503);
  }

  const json = await request.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return jsonError("Invalid email", 400);
  }

  await prisma.waitlistEntry.upsert({
    where: { email: parsed.data.email },
    create: { email: parsed.data.email },
    update: {},
  });

  return jsonOk({ ok: true });
}
