export function Overview({ stats }: { stats: { label: string; value: number; delta: string }[] }) {
  return (
    <main className="p-8">
      <div className="grid grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border p-6 shadow-lg transition hover:-translate-y-1 hover:shadow-2xl">
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-3xl font-bold">{stat.value}</p>
            <p className="text-xs text-emerald-600">{stat.delta}</p>
            <div className="mt-4 h-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
          </div>
        ))}
      </div>
    </main>
  );
}
