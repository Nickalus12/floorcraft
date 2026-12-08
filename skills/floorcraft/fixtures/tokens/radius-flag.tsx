// floorcraft-corpus
export function Flagged() {
  return (
    <div>
      <Badge /*flag*/ className="rounded-full px-2 py-0.5 text-xs">New</Badge>
      <span /*flag*/ className="badge rounded-full bg-muted px-2">x</span>
      <button /*flag*/ className="rounded-full bg-primary px-4 py-2">Save</button>
      <Chip /*flag*/ className="rounded-[999px] px-2">a</Chip>
      <span /*flag*/ className="tag rounded-[9999px] px-2">t</span>
      <span /*flag*/ className="chip rounded-[var(--radius-full)] px-2">c</span>
      <div /*flag*/ style={{ borderRadius: "var(--radius-full)", padding: "2px 8px" }} className="tag">t</div>
      <Button
        variant="outline"
        className="rounded-full px-5" /*flag*/
      >
        Go
      </Button>
    </div>
  );
}
