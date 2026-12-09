# envelope-budget direction

## Drafted directions

1. Teller ledger green. Green-tinged grey paper like a cheque-book cover, bottle green ink-stamp accent, rust red only for overspent. A humanist sans with tabular figures. Reads as a bank passbook, calm and trustworthy, a little formal.
2. Kraft pay envelope. Brown kraft paper tone, a postal blue for the primary action, hand-stamped labels. A slab-leaning serif for envelope names. Warm and tactile, but it sits close to the cream and serif look and the figures get harder to scan.
3. Postal blue and air-mail stripes. Pale blue-white paper, red and blue edge stripes, a condensed sans. Distinct, but the stripes are decoration and compete with the amounts.

## Pick

Direction 1. Money screens are read for amounts and for "am I over", and the muted green paper keeps the amounts and the single red warning the loudest things on the page. Direction 2 would have cost scan speed and drifted into a stock warm-serif look; direction 3 would have spent the accent on ornament.

## Block

```
Surface: product
Who: One person at a phone or laptop, checking mid-month before a purchase or right after one.
Job: See what is left in each envelope, move money between two of them, and log a purchase in a few seconds.
Dials: variance 5 / motion 3 / density 6
Palette: Ledger paper #eef2ee (green-grey cheque-book cover, the page), panel #f8faf7 (the quick-log and move sheets), ink #17231d (text, from ledger ink), bottle green #1f6b4a (the one filled action, focus rings and the Cover link, from ledger and eyeshade green), slate #3b5246 (envelope bars), rust #9b2c1a (overspent figures and field errors only, from red-ink corrections in a ledger).
Type: One humanist sans stack from the system (Avenir Next, Segoe UI, Noto Sans), no web fonts, on a three-size ladder of 13, 16 and 40 px. Tabular lining figures on every amount so columns of money line up.
Layout: One page that scrolls. Headline left-to-spend with its per-day comparison, then envelopes as a ruled list with a bar and a Move action per row; the quick purchase form sits beside the list on desktop and above it on a phone. Recent purchases stay quiet below the form.
Decision: Log purchase is the only filled button on the page (the move sheet has its own while it is open), and the form is always open on the page, not behind an add button. Cut: charts, category icons, goals, accounts, and any month-over-month trend.
Source: shadcn fallback not used (single static HTML file, no React, no registry); 21st API key not available, so the markup is built by hand.
Rejected: Kraft pay envelope (warm serif, hard to scan amounts, close to the cream-serif tell); Postal blue air-mail stripes (ornament would compete with the amounts).
```
