export function Queue({ rows, isLoading }: { rows: { id: string; subject: string; requester: string; waiting: number; priority: string; assignee: string }[]; isLoading: boolean }) {
  return (
    <div className="flex h-dvh bg-[var(--paper)] text-[var(--ink)]">
      <nav aria-label="Sections" className="w-56 shrink-0 border-r border-[var(--line)]">
        <a aria-current="page" className="block px-4 py-2 text-sm font-medium focus-visible:ring-2" href="/queue">Queue</a>
        <a className="block px-4 py-2 text-sm focus-visible:ring-2" href="/macros">Macros</a>
        <a className="block px-4 py-2 text-sm focus-visible:ring-2" href="/reports">Reports</a>
      </nav>
      <main className="min-w-0 flex-1 overflow-auto" aria-busy={isLoading}>
        <header className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <div>
            <h1 className="text-lg font-medium">Open tickets</h1>
            <p className="text-sm text-[var(--muted)]">14 waiting over 2 hours.</p>
          </div>
          <button className="h-9 rounded-md bg-[var(--accent)] px-3 text-sm text-[var(--accent-ink)] focus-visible:ring-2" type="button">Assign to me</button>
        </header>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-left">
              <th className="px-6 py-2 font-medium" scope="col">Subject</th>
              <th className="px-6 py-2 font-medium" scope="col">Requester</th>
              <th className="px-6 py-2 font-medium text-right" scope="col">Waiting</th>
              <th className="px-6 py-2 font-medium" scope="col">Priority</th>
              <th className="px-6 py-2 font-medium" scope="col">Assignee</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td className="px-6 py-3 text-[var(--muted)]" colSpan={5}>Loading tickets</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="px-6 py-6 text-[var(--muted)]" colSpan={5}>No tickets yet. New tickets appear here as customers write in.</td></tr>
            ) : (
              rows.map((row) => (
                <tr className="border-b border-[var(--line)]" key={row.id}>
                <td className="px-6 py-3">{row.subject}</td>
                <td className="px-6 py-3">{row.requester}</td>
                <td className="px-6 py-3 num text-right tabular-nums">{row.waiting}</td>
                <td className="px-6 py-3">{row.priority}</td>
                <td className="px-6 py-3">{row.assignee}</td>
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
