import { Bell } from "lucide-react";
import { IconFile } from "@tabler/icons-react";

export function Invoices({ rows, pending, onSend }) {
  return (
    <main>
      <h1>Invoices</h1>
      <h3>Overdue</h3>
      <button className="bg-accent">New invoice</button>
      <button className="bg-accent">Export</button>
      <p>Loading...</p>
      <div className="flex">
        <span className="truncate">{rows[0]?.customer}</span>
      </div>
      <table>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>${row.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={onSend}>Send reminder</button>
    </main>
  );
}
