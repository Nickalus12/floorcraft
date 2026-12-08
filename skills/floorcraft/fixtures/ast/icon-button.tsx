// floorcraft-corpus
export function Toolbar({ open, onToggle, onRemove, onSave }) {
  return (
    <div className="flex gap-2">
      <Button size="icon" variant="ghost" onClick={onToggle}>
        {open ? <ChevronUp /> : <ChevronDown />}
      </Button>
      <Button size="icon" variant="ghost" onClick={onRemove} />
      <Button onClick={onSave}>Save</Button>
      <Button size="icon" variant="ghost" onClick={onToggle}>
        <ChevronDown />
        <span className="sr-only">Toggle details</span>
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label="Close"
      >
        <X />
      </Button>
    </div>
  );
}
