// floorcraft-corpus
export function Save({ label }) {
  return <button onClick={() => toast.success("Changes saved.")}>{label}</button>;
}
