// floorcraft-corpus
export function Flagged({ rows }) {
  return (
    <div>
      {rows.map((r, i) => <li key={r.id} style={{ animationDelay: `${i * 40}ms` }}>{r.name}</li>)} {/*flag*/}
      {rows.map((r, index) => <li key={r.id} style={{ transitionDelay: `${index * 0.05}s` }}>{r.name}</li>)} {/*flag*/}
      {rows.map((r, i) => <motion.li key={r.id} transition={{ delay: i * 0.05 }}>{r.name}</motion.li>)} {/*flag*/}
      {rows.map((r, i) => <li key={r.id} className={`delay-${i * 100}`}>{r.name}</li>)} {/*flag*/}
    </div>
  );
}
