function optional(name: string): string | undefined {
  const v = process.env[name];
  return v && v.length > 0 ? v : undefined;
}

export const env = {
  appUrl: optional("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000",
  authSecret: optional("AUTH_SECRET"),
  databaseUrl: optional("DATABASE_URL"),
  stripeSecret: optional("STRIPE_SECRET_KEY"),
  stripeConnectClientId: optional("STRIPE_CONNECT_CLIENT_ID"),
  stripeWebhookSecret: optional("STRIPE_WEBHOOK_SECRET"),
  stripePricePro: optional("STRIPE_PRICE_ID_PRO"),
  stripePaymentLink: optional("STRIPE_PAYMENT_LINK_URL"),
  resendApiKey: optional("RESEND_API_KEY"),
  githubEnabled:
    optional("GITHUB_ID") !== undefined && optional("GITHUB_SECRET") !== undefined,
};

export function hasDatabase(): boolean {
  return Boolean(env.databaseUrl);
}

export function hasAuth(): boolean {
  return Boolean(env.authSecret);
}

/**
 * Demo credentials sign-in (any email + "demo") is an intentional account-takeover
 * vector and must never run in production unless explicitly opted in.
 */
export function isDemoLoginEnabled(): boolean {
  if (process.env.ALLOW_DEMO_LOGIN === "true") return true;
  if (process.env.ALLOW_DEMO_LOGIN === "false") return false;
  return process.env.NODE_ENV !== "production";
}
