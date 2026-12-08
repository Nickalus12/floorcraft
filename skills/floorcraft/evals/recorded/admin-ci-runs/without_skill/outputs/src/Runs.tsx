export function Runs({ runs }: { runs: { id: string; durationMs: number; state: string; startedAt: string }[] }) {
  return (
    <table>
      <tbody>
        {runs.map((r) => (
          <tr key={r.id}><td>{r.durationMs}</td><td>{r.state}</td><td>{r.startedAt}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
