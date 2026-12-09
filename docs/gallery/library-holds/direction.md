# library-holds direction

Surface read: admin. A staff desk tool, used standing at a cart with a tablet or a monitor, sixty rows a morning.

## Three directions drafted

1. Banker's lamp. Cool grey-green paper, graphite ink, one deep lamp-shade green accent. Humanist sans for text, monospace for call numbers. Traced to the green glass lamps on reading-room tables and the spine labels they light.
2. Shelf tag. Warm white, charcoal ink, one amber accent taken from the yellow shelf-end tags and Dewey range signs. A grotesk sans with tight figures. Would have cost: amber fights the "expires today" warning, so the one accent could no longer mean "act here" alone.
3. Date-due stamp. Off-white card stock, navy ink, one stamp-ink violet-blue accent from the due-date stamp, and a slab serif for titles. Would have cost: a serif at 14px in a dense table reads worse, and the stamp blue sits close to default link blue.

Pick: Banker's lamp. Green is not used by any status here, so it can mean only "do this", and the monospace call number is what staff read while walking the stacks.

## Direction block

```
Surface: admin
Who: A circulation clerk at the holds desk before opening, walking the stacks with a printed route or a tablet, then back at the desk to mark books ready.
Job: Pull today's requested books in shelf order, mark them ready for pickup, and settle every hold that expires today.
Dials: variance 3 / motion 1 / density 8 (variance and motion one lower than the admin start because the work is repeated sixty times a morning; density at the admin start)
Palette: Paper #F2F4EF cool grey-green, the reading-room wall. Surface #FBFCFA, the card-stock slip. Ink #1B2620, graphite pencil on a call slip. Muted #55615A, the spine-label grey. Line #D2D9D0, the shelf edge. Primary #1F5E46, lamp-shade green, used only on Mark ready for pickup, the focus ring and the checked boxes. Warn #7A4300 on #FAEED6, the amber expiry flag, text only. Alert #9A2B2B, used only on Not on shelf.
Type: Humanist sans system stack (Seravek, Gill Sans, Candara, Segoe UI) for text, because its open counters hold at 14px; a monospace stack for call numbers and hold ids, because those are read character by character and must line up. No web fonts.
Layout: One page that scrolls. Header with the date, a progress line (how many of the sixty are ready), the short Expire today list with Extend and Release, then the pull list grouped by shelf area in call-number order with a search and four status filters. Selecting rows raises a bottom bar holding the one filled button. On a phone each row becomes a three-line slip, no sideways scroll.
Decision: The list is sorted and grouped in walking order by shelf area and call number, with select-all per area, because the clerk pulls by route, not by patron or by request time. Cut: stat cards, charts, a sidebar of pages that do not exist, patron names.
Source: shadcn fallback in spirit only. This is one static HTML file, so no React, shadcn or registry install is possible. The 21st API key (API_21ST) is not available, so no 21st search or install was run. Markup is written by hand to the shadcn table and toolbar structure.
Rejected: Shelf tag amber, because the accent would collide with the expiry warning. Date-due stamp navy with a slab serif, because a serif in dense rows reads worse and the blue lands near default link blue.
```
