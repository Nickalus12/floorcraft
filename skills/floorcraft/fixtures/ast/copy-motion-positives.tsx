// floorcraft-corpus
export function CopyMotionPositives({ user, rows, queued }) {
  return (
    <div>
      <h1>Welcome back, {user.name}</h1>
      <p>All caught up!</p>
      <button onClick={() => toast.error("Oops, try again")}>Retry</button>
      <span>{rows.length} results</span>
      <NumberTicker value={queued} />
      <div className="rounded-lg border-l-4 border-sky-500 p-4">Sync finished</div>
      <article className="hover:scale-105 hover:shadow-xl">Late</article>
      <style>{`
        .notice { border-radius: 8px; border-left: 4px solid var(--accent); }
        .tile:hover { transform: translateY(-2px); }
      `}</style>
    </div>
  );
}
