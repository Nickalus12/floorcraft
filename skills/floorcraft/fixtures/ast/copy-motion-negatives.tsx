// floorcraft-corpus
export function CopyMotionNegatives({ n, name, count, total, open }) {
  return (
    <div>
      <h1>Welcome back</h1>
      <h2>Hello world example</h2>
      <MenuItem>Hi, {name}</MenuItem>
      <p>Troubleshooting the oops handler</p>
      <span>
        {n} {n === 1 ? "item" : "items"}
      </span>
      <td>{total} USD</td>
      <AnimatedNumber value={n} durationMs={0} />
      <NumberFlow value={n} />
      <Counter count={3} />
      <a href="/x" className="hover:-translate-y-0.5">
        Open
      </a>
      <Card onClick={open} className="hover:shadow-md">
        Open
      </Card>
      <style>{`
        tr.selected td { box-shadow: inset 2px 0 0 var(--accent); }
        .event { border-radius: 4px; border-left: 3px solid var(--source-color); }
        blockquote { border-left: 3px solid var(--line); }
        tr:hover { background: var(--hover); }
      `}</style>
    </div>
  );
}
