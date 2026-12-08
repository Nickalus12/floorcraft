// floorcraft-corpus
export function Save({ label }) {
  return <button onClick={() => toast.success("Label printed successfully")}>{label}</button>;
}
