import Link from "next/link";
import { auth } from "@/auth";
import { SignOutButton } from "@/components/sign-out-button";

export async function SiteHeader() {
  const session = await auth();

  return (
    <header className="border-b border-[var(--color-panel-border)] bg-[var(--color-ink)]/80 backdrop-blur-md sticky top-0 z-50">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-semibold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-emerald-500 text-sm font-bold">
            L
          </span>
          LeakMap
        </Link>
        <nav className="flex items-center gap-3 text-sm text-gray-400 sm:gap-5">
          <Link href="/demo" className="hover:text-white transition-colors">
            Live demo
          </Link>
          <Link href="/sale" className="hidden hover:text-white transition-colors sm:inline">
            Acquisition
          </Link>
          {session?.user ? (
            <>
              <Link href="/dashboard" className="hover:text-white transition-colors">
                Dashboard
              </Link>
              <Link href="/settings" className="hidden hover:text-white transition-colors sm:inline">
                Settings
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-sky-600 px-3 py-1.5 text-white hover:bg-sky-500 transition-colors"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
