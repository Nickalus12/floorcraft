import { sampleInvoices } from "@/lib/invoices"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function ClientsPage() {
  const clients = [...new Set(sampleInvoices.map((invoice) => invoice.customer))].sort()

  return (
    <main className="min-w-0 flex-1 overflow-auto">
      <header className="border-b border-border px-6 py-4">
        <h1 className="text-lg font-medium">Clients</h1>
        <p className="text-sm text-muted-foreground">Sample names taken from the invoice rows.</p>
      </header>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-6">Client</TableHead>
            <TableHead className="pr-6 text-right">Invoices in the sample</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow key={client}>
              <TableCell className="pl-6">{client}</TableCell>
              <TableCell className="pr-6 text-right font-mono tabular-nums">
                {sampleInvoices.filter((invoice) => invoice.customer === client).length}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </main>
  )
}
