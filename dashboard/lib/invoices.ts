// floorcraft-ignore-file FC-HONEST-01 the sample app ships seeded invoices
export type InvoiceStatus = "Open" | "Overdue" | "Paid"

export type Invoice = {
  id: string
  customer: string
  amount: number
  status: InvoiceStatus
  due: string
}

export const sampleInvoices: Invoice[] = [
  { id: "INV-1042", customer: "Harbor & Pine", amount: 4280, status: "Overdue", due: "2026-03-02" },
  { id: "INV-1048", customer: "Northline Press", amount: 1860, status: "Open", due: "2026-04-18" },
  { id: "INV-1051", customer: "Marlowe Books", amount: 940, status: "Overdue", due: "2026-02-11" },
  { id: "INV-1055", customer: "Field Note Co", amount: 3120, status: "Paid", due: "2026-03-20" },
  { id: "INV-1060", customer: "Cedar Supply", amount: 640, status: "Open", due: "2026-04-02" },
  { id: "INV-1064", customer: "Kinfolk Goods", amount: 2210, status: "Overdue", due: "2026-01-28" },
]

export const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

export function overdueSummary(invoices: Invoice[]) {
  const overdue = invoices.filter((invoice) => invoice.status === "Overdue")
  const total = overdue.reduce((sum, invoice) => sum + invoice.amount, 0)
  return { count: overdue.length, total }
}
