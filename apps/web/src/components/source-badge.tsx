type Source = "demo" | "stripe" | "cached";

const LABELS: Record<Source, { text: string; className: string }> = {
  demo: { text: "Demo data", className: "bg-amber-500/15 text-amber-200 border-amber-500/30" },
  cached: { text: "Live · cached", className: "bg-sky-500/15 text-sky-200 border-sky-500/30" },
  stripe: { text: "Live · Stripe", className: "bg-emerald-500/15 text-emerald-200 border-emerald-500/30" },
};

export function SourceBadge({ source }: { source: Source }) {
  const { text, className } = LABELS[source];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {text}
    </span>
  );
}
