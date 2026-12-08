export function SupportQueue() {
  return (
    <div className="flex h-dvh bg-[var(--paper)] text-[var(--ink)]">
      <nav aria-label="Sections" className="flex w-56 shrink-0 flex-col border-r border-[var(--line)]">
        <p className="px-4 py-5 text-sm font-medium">Help desk</p>
        <a aria-current="page" className="px-4 py-2 text-sm aria-[current=page]:bg-[var(--hover)] aria-[current=page]:font-medium focus-visible:ring-2" href="/queue">
          Queue
        </a>
        <a className="px-4 py-2 text-sm focus-visible:ring-2" href="/macros">
          Macros
        </a>
      </nav>
      <main className="min-w-0 flex-1 overflow-auto">
        <header className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <h1 className="text-lg font-medium">Waiting on us, oldest first</h1>
          <button className="h-9 rounded-md bg-[var(--accent)] px-3 text-sm text-[var(--accent-ink)] focus-visible:ring-2" type="button">
            Assign to me
          </button>
        </header>
        <p className="px-6 pt-6 text-3xl font-medium tabular-nums">3 days</p>
        <p className="px-6 text-sm text-[var(--muted)]">Oldest unanswered ticket. Sample rows, not customer data.</p>
        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-left">
              <th className="px-6 py-2 font-medium">Subject</th>
              <th className="px-6 py-2 text-right font-medium">Waiting</th>
              <th className="px-6 py-2 font-medium">State</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[var(--line)]">
              <td className="px-6 py-3">Export stops at the first page</td>
              <td className="px-6 py-3 text-right tabular-nums">3 d</td>
              <td className="px-6 py-3 font-medium text-[var(--danger)]">Breached</td>
            </tr>
            <tr className="border-b border-[var(--line)]">
              <td className="px-6 py-3">Locked out after a password reset</td>
              <td className="px-6 py-3 text-right tabular-nums">5 h</td>
              <td className="px-6 py-3 text-[var(--muted)]">Open</td>
            </tr>
          </tbody>
        </table>
      </main>
      <style>{`
        :root {
          --paper: #eef1f4;
          --ink: #18212b;
          --muted: #55606c;
          --line: #d6dce3;
          --hover: #e2e8ef;
          --accent: #24476b;
          --accent-ink: #eef1f4;
          --danger: #a3311f;
        }
        body { font-family: "Source Sans 3", sans-serif; }
        @keyframes row-in { from { opacity: 0; } to { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none; transition: none; }
        }
        button { transition: background-color 120ms ease-out; }
      `}</style>
    </div>
  );
}
