import Link from "next/link"
import { notFound } from "next/navigation"
import { money, sampleInvoices } from "@/lib/invoices"

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const invoice = sampleInvoices.find((item) => item.id === id)
  if (!invoice) notFound()

  return (
    <main className="min-w-0 flex-1 overflow-auto">
      <header className="border-b border-border px-6 py-4">
        <h1 className="text-lg font-medium">{invoice.id}</h1>
        <p className="text-sm text-muted-foreground">Sample invoice. Not a live record.</p>
      </header>
      <dl className="grid max-w-md grid-cols-[8rem_1fr] gap-y-3 px-6 py-6 text-sm">
        <dt className="text-muted-foreground">Customer</dt>
        <dd>{invoice.customer}</dd>
        <dt className="text-muted-foreground">Amount</dt>
        <dd className="font-mono tabular-nums">{money.format(invoice.amount)}</dd>
        <dt className="text-muted-foreground">Status</dt>
        <dd>{invoice.status}</dd>
        <dt className="text-muted-foreground">Due</dt>
        <dd className="font-mono tabular-nums">{invoice.due}</dd>
      </dl>
      <p className="px-6">
        <Link href="/" className="text-sm underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring">
          Back to invoices
        </Link>
      </p>
    </main>
  )
}
