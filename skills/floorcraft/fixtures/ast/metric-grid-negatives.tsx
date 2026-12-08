// floorcraft-corpus
export function MetricGridNegatives({ a, b, c, d }) {
  return (
    <main>
      <div className="grid grid-cols-4">
        <img src="/a.png" alt="First" />
        <img src="/b.png" alt="Second" />
        <img src="/c.png" alt="Third" />
        <img src="/d.png" alt="Fourth" />
      </div>
      <div className="grid grid-cols-4">
        <label>
          First <input name="a" value={a} />
        </label>
        <label>
          Second <input name="b" value={b} />
        </label>
        <label>
          Third <input name="c" value={c} />
        </label>
        <label>
          Fourth <input name="d" value={d} />
        </label>
      </div>
    </main>
  );
}
