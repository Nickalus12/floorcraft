# Finish rules

Finish rules are craft. They are answered in critique and do not fail the detector. 18 rules. The index is [../floor.md](../floor.md).

## Contents

- [FC-COPY-04](#fc-copy-04) Straight quotes or three periods where a quote or an ellipsis belongs.
- [FC-COPY-05](#fc-copy-05) A button verb that does not match the confirmation.
- [FC-A11Y-03](#fc-a11y-03) A skipped heading level.
- [FC-CHROME-04](#fc-chrome-04) More than one primary button style on a page.
- [FC-CHROME-05](#fc-chrome-05) A status badge whose word is repeated in a title tooltip, a hidden span, or behind a "Status:" prefix in a Status column. Or the opposite: Failed set in the same weight and color as Succeeded, so the row that needs action hides.
- [FC-ICON-03](#fc-icon-03) Two icon libraries on one screen.
- [FC-DATA-01](#fc-data-01) A chart with no text or table equivalent.
- [FC-STATE-01](#fc-state-01) The never-had-data empty state and the filtered-to-nothing state share one sentence.
- [FC-STATE-02](#fc-state-02) An async primary action with no pending state.
- [FC-TYPE-06](#fc-type-06) Numbers in a column or a comparison without tabular figures.
- [FC-LAYOUT-01](#fc-layout-01) Truncated text inside a flex child that is missing min-width: 0.
- [FC-STATE-03](#fc-state-03) A table of records that maps over its rows with no branch for zero rows.
- [FC-STATE-06](#fc-state-06) An await or mutation call with no catch, no onError, and no rollback, followed by UI that already shows success or the new value.
- [FC-STATE-07](#fc-state-07) An error panel that says Something went wrong, with no cause, no retry, and no route back.
- [FC-A11Y-10](#fc-a11y-10) Fifty Edit, Delete, or View buttons in one table, each with the same label or aria-label.
- [FC-DATA-02](#fc-data-02) An ISO timestamp, an unrounded float, a bare integer amount, or an enum slug such as in_progress printed in a table cell or a detail row.
- [FC-DATA-03](#fc-data-03) One total appears in the page header, again in a summary strip, and again above the table, or a stat tile and a chart title both state it.
- [FC-TYPE-07](#fc-type-07) An amount, quantity, or percentage column aligned left, or centered, with its header on the other side.

## FC-COPY-04

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** Straight quotes or three periods where a quote or an ellipsis belongs.

**Why.** Small type details are where a screen stops looking generated.

**Fix.** Curly quotes in prose. An ellipsis character. Loading copy ends with …

Bad:

```
<p>Loading...</p>
```

Good:

```
<p>Loading…</p>
```

## FC-COPY-05

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** A button verb that does not match the confirmation.

**Why.** People learn a product by the words repeating. “Publish” should result in “Published.”

**Fix.** Use the same verb through the action, the pending state, and the result.

Bad:

```
<button>Submit</button> toast: "Success!"
```

Good:

```
<button>Publish schedule</button> toast: "Schedule published."
```

## FC-A11Y-03

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** A skipped heading level.

**Why.** The outline is how a lot of people move through a dense screen.

**Fix.** h1 for the page, h2 for sections, no jumps.

Bad:

```
<h1>Stock below reorder point</h1><h3>Warehouse 2</h3>
```

Good:

```
<h1>Stock below reorder point</h1><h2>Warehouse 2</h2>
```

## FC-CHROME-04

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** More than one primary button style on a page.

**Why.** Two filled accents means the page never decided what the action is.

**Fix.** One filled button. Everything else is quiet: border, or text.

Bad:

```
<button className="bg-accent" /><button className="bg-accent" />
```

Good:

```
<button className="bg-[var(--accent)]">Add shift</button><button className="border">Export</button>
```

## FC-CHROME-05

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A status badge whose word is repeated in a title tooltip, a hidden span, or behind a "Status:" prefix in a Status column. Or the opposite: Failed set in the same weight and color as Succeeded, so the row that needs action hides.

**Why.** Each extra copy is more to read, and a screen reader says it twice. A column where every state looks the same makes the reader read every cell to find the one that matters.

**Fix.** The word, plus one cue: a tone, or an icon where the tone alone is not enough. Give states that need action more weight or the danger tone, and keep settled states quiet.

Bad:

```
<td><Badge tone="danger" title="Failed">Status: Failed<span className="sr-only">Failed</span></Badge></td>
```

Good:

```
<td><Badge tone={run.state === "failed" ? "danger" : "neutral"}>{STATE_LABEL[run.state]}</Badge></td>
```

## FC-ICON-03

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Two icon libraries on one screen.

**Why.** Stroke, corner, and weight will not match, and the screen looks assembled.

**Fix.** One set. A brand mark can be the exception, in one or two places.

Bad:

```
import { Bell } from "lucide-react"; import { IconBell } from "@tabler/icons-react"
```

Good:

```
import { Bell, FileText } from "lucide-react"
```

## FC-DATA-01

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A chart with no text or table equivalent.

**Why.** An SVG is a shape. The values are missing for anyone who cannot see it, and often for anyone who can.

**Fix.** The number and its comparison in text. The chart is optional. A table can carry the series.

Bad:

```
<Chart />
```

Good:

```
<p className="tabular-nums">38 min</p><p>Median first reply, 6 minutes faster than last week.</p>
```

## FC-STATE-01

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** The never-had-data empty state and the filtered-to-nothing state share one sentence.

**Why.** “No results” on a brand-new account looks like a broken product. On a tight filter it looks like a lecture.

**Fix.** New account: the next action. Filtered empty: what to widen, and a control that does it.

Bad:

```
<p>No results</p>
```

Good:

```
<p>No shipments to Denver this week.</p><button>Show all destinations</button>
```

## FC-STATE-02

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** An async primary action with no pending state.

**Why.** People click again when nothing changes. The second click is how duplicate records and double charges happen.

**Fix.** The button stays enabled until the request starts, then shows a pending label and ignores another submit.

Bad:

```
<button>Publish schedule</button>
```

Good:

```
<button aria-busy={pending}>{pending ? "Publishing…" : "Publish schedule"}</button>
```

## FC-TYPE-06

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** Numbers in a column or a comparison without tabular figures.

**Why.** Proportional digits shift as values update. A list of amounts becomes hard to scan.

**Fix.** font-variant-numeric: tabular-nums on any figure that lines up with another figure.

Bad:

```
<td>1,204</td>
```

Good:

```
<td className="tabular-nums">1,204</td>
```

## FC-LAYOUT-01

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** Truncated text inside a flex child that is missing min-width: 0.

**Why.** The flex item refuses to shrink, and the email address or the long file name spills out of the row.

**Fix.** min-w-0 on the flex child, then truncate or line-clamp.

Bad:

```
<div className="flex"><span className="truncate">
```

Good:

```
<div className="flex"><span className="min-w-0 truncate">
```

## FC-STATE-03

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A table of records that maps over its rows with no branch for zero rows.

**Why.** With no rows the table is a header over white space. It looks broken, and it looks the same whether the account is new or the filter is tight.

**Fix.** Branch on the row count. Render one full-width row that says why it is empty and what to do next. FC-STATE-01 covers the wording.

Bad:

```
<tbody>{rows.map((row) => <Row key={row.id} row={row} />)}</tbody>
```

Good:

```
<tbody>{rows.length === 0 ? <EmptyRow /> : rows.map((row) => <Row key={row.id} row={row} />)}</tbody>
```

## FC-STATE-06

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** An await or mutation call with no catch, no onError, and no rollback, followed by UI that already shows success or the new value.

**Why.** When the request fails the screen keeps the lie. The person moves on, and the record on the server is not what they saw.

**Fix.** Update at once only when success is likely. On error, restore the previous value, say what failed in plain words, and offer retry. Reconcile with the server response either way.

Bad:

```
setShifts(next); await api.shifts.update(id, patch);
```

Good:

```
setShifts(next); try { await api.shifts.update(id, patch); } catch { setShifts(previous); notify("Thursday’s shift was not saved. Try again."); }
```

## FC-STATE-07

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** An error panel that says Something went wrong, with no cause, no retry, and no route back.

**Why.** The person is stuck on a screen they did not break. Support gets a screenshot with no detail on it.

**Fix.** Say what failed in the person's terms, keep their input, offer retry, and give a way back or a reference id they can quote.

Bad:

```
<p>Something went wrong.</p>
```

Good:

```
<p>Tickets did not load. The help desk service timed out.</p><button onClick={retry}>Retry</button><a href="/queues">Back to queues</a>
```

## FC-A11Y-10

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** Fifty Edit, Delete, or View buttons in one table, each with the same label or aria-label.

**Why.** A screen reader lists the controls with no way to tell which record each one acts on. Voice control cannot target one.

**Fix.** Add the record to the name: “Edit ticket 3318”. Keep the visible label short and carry the rest in aria-label or an sr-only span.

Bad:

```
<button aria-label="Edit">Edit</button>
```

Good:

```
<button aria-label={`Edit ticket ${row.number}`}>Edit</button>
```

## FC-DATA-02

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** An ISO timestamp, an unrounded float, a bare integer amount, or an enum slug such as in_progress printed in a table cell or a detail row.

**Why.** The value is correct and unreadable. Amounts do not show a currency, dates do not follow the reader's locale, and slugs are not words.

**Fix.** Format with Intl for the user's locale: dates, numbers, and currency. Map each enum to a label. Keep the raw value in a title or an export, not in the cell.

Bad:

```
<td>{row.createdAt}</td><td>{row.total}</td><td>{row.status}</td>
```

Good:

```
<td>{dateFmt.format(new Date(row.createdAt))}</td><td className="tabular-nums">{moneyFmt.format(row.total)}</td><td>{STATUS_LABEL[row.status]}</td>
```

## FC-DATA-03

**Tier.** finish. **Surfaces.** admin, product. **Check.** render.

**Tell.** One total appears in the page header, again in a summary strip, and again above the table, or a stat tile and a chart title both state it.

**Why.** Repetition looks like information and is padding. The copies also drift: one rounds, one lags a refresh, and the reader stops trusting both.

**Fix.** Pick the one place the figure lives and put its period and comparison there. Nearby elements show the breakdown, not the total again. Table footers and pagers keep their own totals.

Bad:

```
<h1>Backorders <span>214</span></h1><Stat label="Backorders" value={214} /><p>214 lines waiting</p>
```

Good:

```
<h1>Backorders, warehouse 2</h1><Stat label="Lines waiting" value={214} detail="38 more than last Monday" />
```

## FC-TYPE-07

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** An amount, quantity, or percentage column aligned left, or centered, with its header on the other side.

**Why.** Digits of different magnitudes do not line up, so the eye cannot compare a column of amounts by length.

**Fix.** text-right with tabular-nums on the cell and the header of every numeric column. Keep one decimal convention per column.

Bad:

```
<th>Weight</th><td>1,204.5 kg</td>
```

Good:

```
<th className="text-right">Weight (kg)</th><td className="text-right tabular-nums">1,204.50</td>
```
