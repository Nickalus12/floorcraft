// floorcraft-corpus
export function Clean() {
  return (
    <div>
      <Avatar className="size-8 rounded-full" />
      <img alt="" className="h-10 w-10 rounded-full" />
      <Button size="icon" className="rounded-full" aria-label="Add"><Plus /></Button>
      <button className="size-9 rounded-full p-0" aria-label="Close"><X /></button>
      <button role="switch" aria-checked="true" aria-label="Notifications" className="h-6 w-11 rounded-full bg-primary"><span /></button>
      <Spinner className="animate-spin rounded-full border-2" />
      <Badge className="rounded-md px-2 text-xs">New</Badge>
      <button className="rounded-md bg-primary px-3 py-1">Save</button>
      <div className="progress-track h-1.5 w-full rounded-full bg-muted" />
      <Card className="rounded-lg border p-4">Body</Card>
    </div>
  );
}
