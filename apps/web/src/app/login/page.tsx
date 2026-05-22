import { SiteHeader } from "@/components/site-header";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
        <h1 className="text-2xl font-semibold text-white">Sign in to LeakMap</h1>
        <p className="mt-2 text-sm text-gray-400">
          Demo: any email + password <code className="text-sky-300">demo</code>
        </p>
        <div className="mt-8">
          <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </>
  );
}
