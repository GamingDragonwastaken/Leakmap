"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";

export function WaitlistForm() {
  const { push } = useToast();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (res.ok) {
      setStatus("ok");
      setEmail("");
      push("You're on the waitlist.");
    } else {
      setStatus("error");
      push("Could not join waitlist. Try again.", "error");
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2 max-w-md">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@saas.com"
        className="flex-1 rounded-lg border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder:text-gray-500"
      />
      <button
        type="submit"
        disabled={status === "loading"}
        className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
      >
        Join waitlist
      </button>
      {status === "ok" && <p className="text-sm text-emerald-400 sm:col-span-2">You&apos;re on the list.</p>}
    </form>
  );
}
