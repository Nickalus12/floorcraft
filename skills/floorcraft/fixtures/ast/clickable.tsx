// floorcraft-corpus
export function Rows({ rows, open }) {
  return (
    <table>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td onClick={() => open(row)} title="Press role=button tabIndex=0 to open">
              {row.customer}
            </td>
            <td
              onClick={() => open(row)}
              data-hint="a > b"
              role="button"
              tabIndex={0}
              onKeyDown={(event) => event.key === "Enter" && open(row)}
            >
              {row.amount}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
