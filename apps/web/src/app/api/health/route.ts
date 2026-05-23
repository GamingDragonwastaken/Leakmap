import { hasAuth, hasDatabase } from "@/lib/env";
import { jsonOk } from "@/lib/api";

export async function GET() {
  return jsonOk({
    status: "ok",
    version: "0.1.0",
    checks: {
      database: hasDatabase(),
      auth: hasAuth(),
    },
  });
}
