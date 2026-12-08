// floorcraft-corpus
export function PurgeButton({ id }) {
  // TODO: put this behind a confirm dialog with undo
  return <Button onClick={() => api.invoices.delete(id)}>Purge</Button>;
}
