export function OrdersPage({ rows, isLoading }: { rows: { id: string; customer: string; total: number }[]; isLoading: boolean }) {
  return (
    <div className="flex h-dvh bg-[var(--paper)] text-[var(--ink)]">
      <nav aria-label="Sections" className="w-56 shrink-0 border-r border-[var(--line)]">
        <a aria-current="page" className="block px-4 py-2 text-sm font-medium focus-visible:ring-2" href="/orders">Orders</a>
        <a className="block px-4 py-2 text-sm focus-visible:ring-2" href="/customers">Customers</a>
      </nav>
      <main className="min-w-0 flex-1 overflow-auto" aria-busy={isLoading}>
        <header className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <div>
            <h1 className="text-lg font-medium">Orders in production</h1>
            <p className="text-sm text-[var(--muted)]">6 due this week.</p>
          </div>

        </header>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-left">
              <th className="px-6 py-2 font-medium" scope="col">Customer</th>
              <th className="px-6 py-2 font-medium text-right" scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td className="px-6 py-3 text-[var(--muted)]" colSpan={2}>Loading orders</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="px-6 py-6 text-[var(--muted)]" colSpan={2}>No orders yet.</td></tr>
            ) : (
              rows.map((row) => (
                <tr className="border-b border-[var(--line)]" key={row.id}>
                <td className="px-6 py-3">{row.customer}</td>
                <td className="px-6 py-3 num text-right tabular-nums">{row.total}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </main>
      <style>{`
        :root {
          --paper: oklch(98% 0.004 95);
          --ink: oklch(24% 0.01 95);
          --muted: oklch(48% 0.01 95);
          --line: oklch(88% 0.006 95);
          --accent: oklch(46% 0.13 250);
          --accent-ink: oklch(98% 0.004 95);
          --bad: oklch(48% 0.16 27);
        }
        .num { font-variant-numeric: tabular-nums; }
      `}</style>
    </div>
  );
}
