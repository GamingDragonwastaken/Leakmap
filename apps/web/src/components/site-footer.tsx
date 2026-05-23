import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-panel-border)] mt-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-white">LeakMap</p>
          <p className="mt-1 text-sm text-gray-500">Revenue Leak Map for Stripe SaaS</p>
        </div>
        <nav className="flex flex-wrap gap-6 text-sm text-gray-400">
          <Link href="/demo" className="hover:text-white transition-colors">
            Demo
          </Link>
          <Link href="/sale" className="hover:text-white transition-colors">
            Acquisition
          </Link>
          <Link href="/login" className="hover:text-white transition-colors">
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}
