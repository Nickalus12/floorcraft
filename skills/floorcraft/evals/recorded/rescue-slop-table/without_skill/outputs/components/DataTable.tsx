export function SlopTable({ rows }) {
  return (
    <section>
      <Table>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <Checkbox checked={row.selected} />
              </TableCell>
              <TableCell className="tabular-nums">{row.customer}</TableCell>
              <TableCell>
                <Button size="icon" variant="ghost">
                  <Trash2 />
                </Button>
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
