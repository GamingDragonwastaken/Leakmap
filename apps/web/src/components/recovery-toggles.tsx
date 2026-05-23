"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";

const LABELS: Record<string, string> = {
  failed_renewal: "Failed renewals",
  past_due: "Past-due invoices",
  expiring_card: "Expiring cards",
  canceled_trial: "Canceled trials",
  discount_bleed: "Discount bleed",
  involuntary_spike: "Involuntary spike",
};

interface Config {
  category: string;
  enabled: boolean;
  emailsSent: number;
}

export function RecoveryToggles({ configs }: { configs: Config[] }) {
  const { push } = useToast();
  const [state, setState] = useState(configs);
  const [loading, setLoading] = useState<string | null>(null);

  async function toggle(category: string, enabled: boolean) {
    setLoading(category);
    const res = await fetch("/api/recovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, enabled }),
    });
    setLoading(null);
    if (!res.ok) {
      push("Failed to update sequence", "error");
      return;
    }
    setState((s) =>
      s.map((c) => (c.category === category ? { ...c, enabled } : c)),
    );
    push(enabled ? "Sequence enabled" : "Sequence disabled");
  }

  return (
    <ul className="mt-4 space-y-3">
      {state.map((c) => (
        <li
          key={c.category}
          className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-900/50 px-4 py-3"
        >
          <div>
            <p className="text-sm font-medium text-gray-200">
              {LABELS[c.category] ?? c.category}
            </p>
            <p className="text-xs text-gray-500">{c.emailsSent} emails sent</p>
          </div>
          <button
            type="button"
            disabled={loading === c.category}
            onClick={() => toggle(c.category, !c.enabled)}
            className={`relative h-7 w-12 rounded-full transition-colors ${
              c.enabled ? "bg-sky-600" : "bg-gray-700"
            }`}
            aria-pressed={c.enabled}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                c.enabled ? "left-5" : "left-0.5"
              }`}
            />
          </button>
        </li>
      ))}
    </ul>
  );
}
