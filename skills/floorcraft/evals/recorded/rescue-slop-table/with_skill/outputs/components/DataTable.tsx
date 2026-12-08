export function DataTable({ rows, isLoading }: { rows: { id: string; customer: string; total: number }[]; isLoading: boolean }) {
  return (
    <table aria-busy={isLoading} className="w-full text-sm">
      <thead>
        <tr className="text-left">
          <th scope="col">Customer</th>
          <th className="text-right" scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        {isLoading ? (
          <tr><td colSpan={2}>Loading orders</td></tr>
        ) : rows.length === 0 ? (
          <tr><td colSpan={2}>No orders yet. Orders appear here when a customer checks out.</td></tr>
        ) : (
          rows.map((row) => (
            <tr key={row.id}>
              <td>{row.customer}</td>
              <td className="num text-right tabular-nums">{row.total}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
