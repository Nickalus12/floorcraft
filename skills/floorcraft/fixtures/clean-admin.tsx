export function InvoiceAdmin() {
  return (
    <div className="flex h-dvh bg-[var(--paper)] text-[var(--ink)]">
      <nav aria-label="Sections" className="flex w-60 shrink-0 flex-col border-r border-[var(--line)]">
        <p className="px-4 py-5 text-sm font-medium">Northwind Billing</p>
        <a className="px-4 py-2 text-sm focus-visible:ring-2" href="/invoices">
          Invoices
        </a>
      </nav>
      <main className="min-w-0 flex-1 overflow-auto">
        <header className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <div>
            <h1 className="text-lg font-medium">Invoices</h1>
            <p className="text-sm text-[var(--muted)]">12 open. 3 overdue.</p>
          </div>
          <button className="h-9 rounded-md bg-[var(--accent)] px-3 text-sm text-[var(--accent-ink)] focus-visible:ring-2" type="button">
            New invoice
          </button>
        </header>
        <p className="px-6 pt-6 text-3xl font-medium tabular-nums">$48,210</p>
        <p className="px-6 text-sm text-[var(--muted)]">Collected this month, up 6% from April.</p>
        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-left">
              <th className="px-6 py-2 font-medium">Customer</th>
              <th className="px-6 py-2 text-right font-medium">Amount</th>
              <th className="px-6 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[var(--line)]">
              <td className="px-6 py-3">Harbor & Pine</td>
              <td className="num px-6 py-3 text-right tabular-nums">$4,280</td>
              <td className="px-6 py-3">Overdue</td>
            </tr>
          </tbody>
        </table>
      </main>
      <style>{`
        :root {
          --paper: #f6f4ef;
          --ink: #1c1915;
          --muted: #5c564c;
          --line: #e4dfd6;
          --accent: #355e49;
          --accent-ink: #f6f4ef;
        }
        body { font-family: "IBM Plex Sans", sans-serif; }
        .num { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; }
        @keyframes row-in { from { opacity: 0; } to { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none; transition: none; }
        }
        button { transition: background-color 120ms ease-out; }
      `}</style>
    </div>
  );
}
