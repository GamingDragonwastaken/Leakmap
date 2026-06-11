"use client";

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

interface LoginFormProps {
  demoEnabled: boolean;
  githubEnabled: boolean;
}

export function LoginForm({ demoEnabled, githubEnabled }: LoginFormProps) {
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/dashboard";
  const [email, setEmail] = useState("founder@demo.saas");
  const [password, setPassword] = useState("demo");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onDemoSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid credentials (use password: demo)");
      return;
    }
    window.location.href = callbackUrl;
  }

  return (
    <div className="space-y-6">
      {demoEnabled && (
        <form onSubmit={onDemoSubmit} className="space-y-4">
          <label className="block text-sm">
            <span className="text-gray-400">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-white"
            />
          </label>
          <label className="block text-sm">
            <span className="text-gray-400">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-white"
            />
          </label>
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-sky-600 py-2.5 text-sm font-medium text-white hover:bg-sky-500 disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in with demo"}
          </button>
        </form>
      )}
      {githubEnabled && (
        <button
          type="button"
          onClick={() => signIn("github", { callbackUrl })}
          className="w-full rounded-lg border border-gray-600 py-2.5 text-sm text-gray-200 hover:border-gray-500"
        >
          Continue with GitHub
        </button>
      )}
    </div>
  );
}
