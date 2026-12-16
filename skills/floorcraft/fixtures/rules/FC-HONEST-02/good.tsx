// floorcraft-corpus
export function Form() { return <button onClick={async () => { await fetch("/api/send"); setMsg("Message sent"); }}>Send</button>; }
