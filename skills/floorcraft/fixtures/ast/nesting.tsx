// floorcraft-corpus
export function Metrics({ total }) {
  return (
    <div className="rounded-2xl border p-4"><div className="rounded-xl border p-2">{total}</div></div>
  );
}

export function Split({ total }) {
  return (
    <section className="rounded-2xl border p-4">
      <div
        className={cn(
          "rounded-xl p-2",
          "border",
        )}
      >
        {total}
      </div>
    </section>
  );
}

export function Siblings() {
  return (
    <div className="grid grid-cols-2">
      <div className="rounded-xl border p-4" />
      <div className="rounded-xl border p-4" />
    </div>
  );
}
