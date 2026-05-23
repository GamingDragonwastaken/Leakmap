"use client";

import { useState } from "react";
import { RecoveryToggles } from "@/components/recovery-toggles";
import { useToast } from "@/components/toast";

interface SettingsClientProps {
  stripeConfigured: boolean;
  billingConfigured: boolean;
  connected: boolean;
  stripeAccountId?: string;
  plan: string;
  recoveryConfigs: { category: string; enabled: boolean; emailsSent: number }[];
  flash?: string;
}

export function SettingsClient({
  stripeConfigured,
  billingConfigured,
  connected,
  stripeAccountId,
  plan,
  recoveryConfigs,
  flash,
}: SettingsClientProps) {
  const { push } = useToast();
  const [billingLoading, setBillingLoading] = useState(false);

  async function disconnect() {
    await fetch("/api/stripe/disconnect", { method: "POST" });
    window.location.reload();
  }

  async function upgrade() {
    setBillingLoading(true);
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    const data = await res.json();
    setBillingLoading(false);
    if (data.url) {
      window.location.href = data.url;
    } else {
      push(data.error ?? "Billing unavailable", "error");
    }
  }

  return (
    <div className="mt-8 space-y-8">
      {flash && (
        <p className="rounded-lg border border-gray-700 bg-gray-900 px-4 py-2 text-sm text-gray-300">
          Status: {flash}
        </p>
      )}

      <section className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
        <h2 className="text-lg font-semibold text-white">Stripe connection</h2>
        {!stripeConfigured ? (
          <p className="mt-2 text-sm text-gray-400">
            Stripe keys not set on server. Use demo dashboard or configure env vars.
          </p>
        ) : connected ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-gray-300">
              Connected: <code className="text-sky-300">{stripeAccountId}</code>
            </p>
            <button
              type="button"
              onClick={disconnect}
              className="rounded-lg border border-rose-500/50 px-4 py-2 text-sm text-rose-300 hover:bg-rose-500/10"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <a
            href="/api/stripe/connect"
            className="mt-4 inline-block rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-500"
          >
            Connect Stripe
          </a>
        )}
      </section>

      <section className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
        <h2 className="text-lg font-semibold text-white">Plan</h2>
        <p className="mt-2 text-sm text-gray-400">
          Current: <span className="text-white capitalize">{plan}</span>
        </p>
        {plan !== "pro" && billingConfigured && (
          <button
            type="button"
            onClick={upgrade}
            disabled={billingLoading}
            className="mt-4 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {billingLoading ? "Loading…" : "Upgrade to Pro — $39/mo"}
          </button>
        )}
      </section>

      {recoveryConfigs.length > 0 && (
        <section className="rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-6">
          <h2 className="text-lg font-semibold text-white">Recovery sequences</h2>
          <p className="mt-1 text-sm text-gray-500">
            Toggle automated dunning per leak type. Emails send when Resend is configured.
          </p>
          <RecoveryToggles configs={recoveryConfigs} />
        </section>
      )}
    </div>
  );
}
