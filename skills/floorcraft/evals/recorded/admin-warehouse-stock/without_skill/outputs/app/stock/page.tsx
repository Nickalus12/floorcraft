export default function Stock({ rows }: { rows: { sku: string; onHand: number }[] }) {
  return (
    <main>
      <h1>Stock</h1>
      <table>
        <tbody>
          {rows.map((r) => (
            <tr key={r.sku}><td>{r.sku}</td><td className="text-center"><CountUp end={r.onHand} /></td></tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
