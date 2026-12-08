"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo } from "react"
import { flexRender } from "@tanstack/react-table"
import { getCoreRowModel, useLegacyTable, type LegacyColumnDef } from "@tanstack/react-table/legacy"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { money, type Invoice } from "@/lib/invoices"

type SortKey = "customer" | "amount" | "due"

export function InvoiceTable({
  rows,
  sort,
  dir,
  query,
}: {
  rows: Invoice[]
  sort: SortKey
  dir: "asc" | "desc"
  query: string
}) {
  const router = useRouter()
  const columns = useMemo<LegacyColumnDef<Invoice>[]>(
    () => [
      { accessorKey: "id", header: "Invoice" },
      {
        accessorKey: "customer",
        header: "Customer",
        cell: ({ getValue }: { getValue: () => unknown }) => {
          const name = String(getValue())
          return <span title={name}>{name}</span>
        },
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ getValue }: { getValue: () => unknown }) => money.format(Number(getValue())),
      },
      { accessorKey: "status", header: "Status" },
      { accessorKey: "due", header: "Due" },
    ],
    [],
  )
  const table = useLegacyTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  })

  function toggle(key: SortKey) {
    const nextDir = sort === key && dir === "asc" ? "desc" : "asc"
    const params = new URLSearchParams(query)
    params.set("sort", key)
    params.set("dir", nextDir)
    router.push(`/?${params.toString()}`)
  }

  return (
    <Table className="max-md:table-fixed">
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => {
              const key = header.column.id
              const sortable = key === "customer" || key === "amount" || key === "due"
              return (
                <TableHead
                  key={header.id}
                  aria-sort={sortable && sort === key ? (dir === "asc" ? "ascending" : "descending") : undefined}
                  className={[
                    key === "amount" ? "text-right" : "",
                    key === "status" ? "pr-6 md:pr-2" : "",
                    key === "due" ? "hidden pr-6 md:table-cell" : "",
                    header.index === 0 ? "pl-6" : "",
                  ].filter(Boolean).join(" ")}
                >
                  {sortable ? (
                    <button
                      type="button"
                      className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => toggle(key)}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {sort === key ? <span aria-hidden="true">{dir === "asc" ? " ↑" : " ↓"}</span> : null}
                    </button>
                  ) : (
                    flexRender(header.column.columnDef.header, header.getContext())
                  )}
                </TableHead>
              )
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id} className="hover:bg-muted">
            {row.getVisibleCells().map((cell) => (
              <TableCell
                key={cell.id}
                className={[
                  cell.column.id === "amount" ? "text-right font-mono tabular-nums" : "",
                  cell.column.id === "customer" ? "max-w-[10rem] truncate" : "",
                  cell.column.id === "status" ? "pr-6 md:pr-2" : "",
                  cell.column.id === "due" ? "hidden pr-6 md:table-cell" : "",
                  cell.column.getIndex() === 0 ? "pl-6" : "",
                ].filter(Boolean).join(" ") || undefined}
              >
                {cell.column.id === "id" ? (
                  <Link href={`/invoices/${row.original.id}`} className="rounded-sm underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                    {row.original.id}
                  </Link>
                ) : (
                  flexRender(cell.column.columnDef.cell, cell.getContext())
                )}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
