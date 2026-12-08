export function Overview({ stats }: { stats: { label: string; value: number; delta: string }[] }) {
  return (
    <main className="p-8">
      <h1 className="text-lg font-medium">Today</h1>
      <p className="num text-3xl tabular-nums">{stats[0]?.value}</p>
      <p className="text-sm">{stats[0]?.label}, {stats[0]?.delta}</p>
      <table className="mt-6 w-full text-sm">
        <tbody>
          {stats.map((stat) => (
            <tr key={stat.label}><td>{stat.label}</td><td className="num text-right tabular-nums">{stat.value}</td><td>{stat.delta}</td></tr>
          ))}
        </tbody>
      </table>
      <button className="mt-4 bg-[var(--accent)] px-3 py-2" type="button">Fill open slots</button>
    </main>
  );
}
