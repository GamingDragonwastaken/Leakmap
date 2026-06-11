import { SiteHeader } from "@/components/site-header";
import { Suspense } from "react";
import { env, isDemoLoginEnabled } from "@/lib/env";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  const demoEnabled = isDemoLoginEnabled();
  const githubEnabled = env.githubEnabled;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
        <h1 className="text-2xl font-semibold text-white">Sign in to LeakMap</h1>
        {demoEnabled ? (
          <p className="mt-2 text-sm text-gray-400">
            Demo: any email + password <code className="text-sky-300">demo</code>
          </p>
        ) : (
          <p className="mt-2 text-sm text-gray-400">Sign in with your account provider.</p>
        )}
        <div className="mt-8">
          {demoEnabled || githubEnabled ? (
            <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
              <LoginForm demoEnabled={demoEnabled} githubEnabled={githubEnabled} />
            </Suspense>
          ) : (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
              No sign-in provider is configured. Set GitHub OAuth credentials (or enable demo
              login for evaluation) — see <code>.env.example</code>.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
