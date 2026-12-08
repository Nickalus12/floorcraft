// floorcraft-corpus
async function deleteInvoice(id) {
  await fetch(`/api/invoices/${id}`, { method: "DELETE" });
}

export function InvoiceRow({ invoice }) {
  return (
    <div>
      <Button onClick={() => deleteInvoice(invoice.id)}>Delete invoice</Button>
    </div>
  );
}
