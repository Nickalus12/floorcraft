// floorcraft-corpus
export function Flagged() {
  return (
    <div>
      <span /*flag*/ className="size-2 rounded-full bg-emerald-500" />
      <br />
      <span /*flag*/ className="h-2.5 w-2.5 rounded-full bg-status-ok" />
      <br />
      <span /*flag*/ className="size-2 rounded-full bg-[var(--status-ok)]" />
      <br />
      <span /*flag*/ className="status-dot" />
      <br />
      <span className="relative flex size-3">
        <span /*flag*/ className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
        <span /*flag*/ className="relative inline-flex size-3 rounded-full bg-sky-500" />
      </span>
      <br />
      <span /*flag*/ className="live-dot animate-pulse" aria-hidden="true" />
      <br />
      <span /*flag*/ className="signal__pulse app-ping" aria-hidden="true" />
      <br />
      <StatusDot /*flag*/ pulse />
      <br />
      <span /*flag*/ style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--ok)" }} />
    </div>
  );
}
