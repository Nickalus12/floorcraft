"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function NewInvoicePage() {
  const [notice, setNotice] = useState("")

  return (
    <main className="min-w-0 flex-1 overflow-auto">
      <header className="border-b border-border px-6 py-4">
        <h1 className="text-lg font-medium">New invoice</h1>
        <p className="text-sm text-muted-foreground">Sample form. It does not save.</p>
      </header>
      <form
        className="max-w-md space-y-4 px-6 py-6"
        onSubmit={(event) => {
          event.preventDefault()
          setNotice("Nothing was sent. This form is not connected yet.")
        }}
      >
        <label className="block text-sm">
          Customer
          <Input name="customer" required className="mt-1 h-9" />
        </label>
        <label className="block text-sm">
          Amount
          <Input name="amount" type="number" min="1" required className="mt-1 h-9 font-mono tabular-nums" />
        </label>
        <div className="flex items-center gap-4">
          <Button type="submit" size="lg">
            Save invoice
          </Button>
          <Link href="/" className="text-sm text-muted-foreground underline-offset-2 hover:underline">
            Cancel
          </Link>
        </div>
        {notice ? <p role="status">{notice}</p> : null}
      </form>
    </main>
  )
}
