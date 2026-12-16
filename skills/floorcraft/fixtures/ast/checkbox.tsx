// floorcraft-corpus
export function InvoiceTable({ rows }) {
  return (
    <Table>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <Checkbox checked={row.selected} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function NotifySettings({ value, onChange }) {
  return (
    <form>
      <Checkbox checked={value} onCheckedChange={onChange} />
    </form>
  );
}

function RowSelectCell({ row }) {
  return <Checkbox checked={row.selected} />;
}

export const columns = [{ id: "select", cell: ({ row }) => <RowSelectCell row={row} /> }];
