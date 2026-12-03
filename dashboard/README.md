# Ledger

A sample invoice admin built with Floorcraft. The direction is in `DESIGN.md`.

A finance operator opens this to see which sample invoices are overdue, then opens one. The overdue total is computed from the rows. New invoice does not pretend to send anything.

```bash
npm install
npm run dev
```

The dev server listens on port 3217. Search, status, and sort stay in the query string. Add `?account=empty` to see an account that has never had an invoice.
