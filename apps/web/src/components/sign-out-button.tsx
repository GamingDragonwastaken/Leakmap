"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="text-gray-500 hover:text-white transition-colors"
    >
      Sign out
    </button>
  );
}
