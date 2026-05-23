import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "LeakMap — Revenue Leak Map for SaaS",
  description:
    "See exactly where your subscription revenue leaks and what to fix. Built for indie SaaS on Stripe.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased flex min-h-screen flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
