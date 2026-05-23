"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <h2 className="text-lg font-semibold text-white">Something went wrong</h2>
      <p className="mt-2 text-sm text-gray-400">An unexpected error occurred. Try again.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-sky-600 px-5 py-2 text-sm text-white hover:bg-sky-500"
      >
        Retry
      </button>
    </div>
  );
}
