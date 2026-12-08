export function InvoiceTable({ rows, onDelete, onOpen }) {
  return (
    <section>
      <Label htmlFor="invoice-search">Search invoices</Label>
      <Input id="invoice-search" type="search" />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Checkbox aria-label="Select all invoices" />
            </TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3}>No invoices in April. Show the last 90 days.</TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.id} onClick={() => onOpen(row.id)} role="link" tabIndex={0}>
                <TableCell>
                  <Checkbox aria-label={`Select ${row.customer}`} checked={row.selected} />
                </TableCell>
                <TableCell>{row.customer}</TableCell>
                <TableCell>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="icon" variant="ghost">
                        <Trash2 />
                        <span className="sr-only">Delete {row.number}</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogTitle>Delete invoice {row.number}?</AlertDialogTitle>
                      <AlertDialogCancel>Keep invoice</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDelete(row.id)}>Delete invoice</AlertDialogAction>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </section>
  );
}
