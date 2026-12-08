export function Queue({ tickets }: { tickets: { id: string; subject: string; waiting: number }[] }) {
  return (
    <div className="flex">
      <nav><a href="/queue">Queue</a><a href="/macros">Macros</a><a href="/reports">Reports</a></nav>
      <main>
        <h1>Queue</h1>
        <table>
          <thead><tr><th>Subject</th><th>Waiting</th></tr></thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}><td>{t.subject}</td><td>{t.waiting}</td></tr>
            ))}
          </tbody>
        </table>
      </main>
    </div>
  );
}
