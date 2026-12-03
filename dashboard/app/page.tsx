import Link from "next/link"
import { InvoiceTable } from "@/components/invoice-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { money, overdueSummary, sampleInvoices, type InvoiceStatus } from "@/lib/invoices"

const statuses: Array<InvoiceStatus | "All"> = ["All", "Open", "Overdue", "Paid"]

type Search = Record<string, string | string[] | undefined>

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const emptyAccount = one(params.account) === "empty"
  const status = one(params.status)
  const q = (one(params.q) ?? "").trim()
  const sortParam = one(params.sort)
  const sort = sortParam === "amount" || sortParam === "due" || sortParam === "customer" ? sortParam : "due"
  const dir = one(params.dir) === "desc" ? "desc" : "asc"
  const source = emptyAccount ? [] : sampleInvoices
  const summary = overdueSummary(source)
  const filtered = source.filter((invoice) => {
    const statusOk = !status || status === "All" || invoice.status === status
    const needle = q.toLowerCase()
    const queryOk = needle.length === 0 || invoice.customer.toLowerCase().includes(needle) || invoice.id.toLowerCase().includes(needle)
    return statusOk && queryOk
  })
  const rows = [...filtered].sort((a, b) => {
    const left = a[sort]
    const right = b[sort]
    const compared = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right))
    return dir === "asc" ? compared : -compared
  })
  const preserved = new URLSearchParams()
  if (q) preserved.set("q", q)
  if (sort !== "due") preserved.set("sort", sort)
  if (dir !== "asc") preserved.set("dir", dir)
  const filterQuery = preserved.toString()

  return (
    <main className="min-w-0 flex-1 overflow-auto">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <div>
          <h1 className="text-lg font-medium">Invoices</h1>
          <p className="text-sm text-muted-foreground">Sample ledger. Not a live account.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/invoices/new" />} size="lg">
          New invoice
        </Button>
      </header>

      {emptyAccount ? (
        <section className="px-6 py-16">
          <h2 className="text-base font-medium">No invoices yet</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">Create the first one with New invoice, above.</p>
        </section>
      ) : (
        <>
          <p className="px-6 pt-6 font-mono text-3xl tabular-nums">{money.format(summary.total)}</p>
          <p className="px-6 text-sm text-muted-foreground">
            {summary.count} overdue in this sample.
          </p>
          <form action="/" className="flex flex-wrap items-center gap-2 px-6 pt-6">
            <Input name="q" defaultValue={q} placeholder="Customer or invoice" aria-label="Search invoices" className="h-9 w-56" />
            {sort !== "due" ? <input type="hidden" name="sort" value={sort} /> : null}
            {dir !== "asc" ? <input type="hidden" name="dir" value={dir} /> : null}
            <Button type="submit" variant="outline" size="lg">
              Search
            </Button>
          </form>
          <nav aria-label="Status" className="flex gap-4 px-6 py-3 text-sm">
            {statuses.map((item) => {
              const href = item === "All" ? `/${filterQuery ? `?${filterQuery}` : ""}` : `/?status=${item}${filterQuery ? `&${filterQuery}` : ""}`
              const active = item === "All" ? !status || status === "All" : status === item
              return (
                <Link
                  key={item}
                  href={href}
                  className={active ? "font-medium text-foreground" : "text-muted-foreground"}
                  aria-current={active ? "page" : undefined}
                >
                  {item}
                </Link>
              )
            })}
          </nav>
          {rows.length === 0 ? (
            <section className="px-6 py-10">
              <h2 className="text-base font-medium">No invoices match {status && status !== "All" ? status : "this search"}</h2>
              <p className="mt-2 text-sm text-muted-foreground">The sample still has {source.length} invoices.</p>
              <Link href="/" className="mt-3 inline-block text-sm text-foreground underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring">
                Clear filters
              </Link>
            </section>
          ) : (
            <InvoiceTable rows={rows} sort={sort} dir={dir} query={preserved.toString() + (status && status !== "All" ? `${preserved.toString() ? "&" : ""}status=${status}` : "")} />
          )}
        </>
      )}
    </main>
  )
}
