// floorcraft-corpus
export function MetricGridPositives({ a, b, c, d }) {
  return (
    <main>
      <div className="grid grid-cols-4">
        <Card>{a}</Card>
        <Card>{b}</Card>
        <Card>{c}</Card>
        <Card>{d}</Card>
      </div>
    </main>
  );
}
