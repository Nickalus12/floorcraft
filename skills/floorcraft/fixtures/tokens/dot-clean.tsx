// floorcraft-corpus
export function Clean() {
  return (
    <div>
      <span className="size-2 rounded-full bg-red-500" aria-label="Offline" />
      <br />
      <span className="size-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
      <span>Connected</span>
      <br />
      <span className="live-dot animate-pulse motion-reduce:animate-none" aria-hidden="true" />
      Recording
      <br />
      <div className="animate-pulse h-4 w-32 rounded bg-muted" />
      <br />
      <span className="carousel-dot size-2 rounded-full bg-muted" />
      <br />
      <span className="size-10 animate-pulse rounded-full bg-muted" />
      <br />
      <StatusDot label="Calls" />
    </div>
  );
}
