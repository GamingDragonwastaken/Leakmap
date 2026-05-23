export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 animate-pulse space-y-8">
      <div className="h-8 w-48 rounded bg-gray-800" />
      <div className="h-24 rounded-2xl bg-gray-800/80" />
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3 h-80 rounded-2xl bg-gray-800/60" />
        <div className="lg:col-span-2 h-64 rounded-2xl bg-gray-800/60" />
      </div>
    </div>
  );
}
