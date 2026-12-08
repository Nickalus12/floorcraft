// floorcraft-corpus
export function LoginForm() {
  return (
    <form>
      <Label htmlFor="email">Email</Label>
      <input id="email" type="email" />
      <input type="search" name="q" />
    </form>
  );
}

export function SearchBox() {
  return <input placeholder="Search invoices" />;
}
