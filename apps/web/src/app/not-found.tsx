import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex flex-1 max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
        <p className="text-6xl font-semibold text-gray-700">404</p>
        <h1 className="mt-4 text-xl font-semibold text-white">Page not found</h1>
        <p className="mt-2 text-sm text-gray-400">This branch doesn&apos;t lead anywhere.</p>
        <Link
          href="/"
          className="mt-8 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-sky-500"
        >
          Back home
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
