// floorcraft-corpus
export function SlopTable({ rows }) {
  return (
    <section>
      <Table>
        <thead>
          <tr>
            <th onClick={() => sortBy("customer")}>Customer</th>
          </tr>
        </thead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} className="group">
              <TableCell>
                <Checkbox checked={row.selected} />
              </TableCell>
              <TableCell>{row.customer}</TableCell>
              <TableCell>
                <div className="opacity-0 group-hover:opacity-100">
                  <Button size="icon" variant="ghost">
                    <Trash2 />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <AlertDialog>
        <AlertDialogContent>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogCancel>No</AlertDialogCancel>
          <AlertDialogAction>Yes</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
