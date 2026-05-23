/** Platform billing (LeakMap Pro) — separate from Stripe Connect for customer data. */

export function isPaymentLinkConfigured(): boolean {
  return Boolean(process.env.STRIPE_PAYMENT_LINK_URL?.trim());
}

export function isPlatformBillingConfigured(): boolean {
  return (
    isPaymentLinkConfigured() ||
    (Boolean(process.env.STRIPE_SECRET_KEY) && Boolean(process.env.STRIPE_PRICE_ID_PRO))
  );
}

export function buildPaymentLinkCheckoutUrl(userId: string, email?: string | null): string {
  const base = process.env.STRIPE_PAYMENT_LINK_URL;
  if (!base) {
    throw new Error("STRIPE_PAYMENT_LINK_URL is not configured");
  }
  const url = new URL(base);
  url.searchParams.set("client_reference_id", userId);
  if (email) {
    url.searchParams.set("prefilled_email", email);
  }
  return url.toString();
}
