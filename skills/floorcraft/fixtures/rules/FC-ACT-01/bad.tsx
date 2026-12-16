// floorcraft-corpus
export function Row({ id }) {
  return <button onClick={() => api.orders.delete(id)}>Delete</button>;
}
