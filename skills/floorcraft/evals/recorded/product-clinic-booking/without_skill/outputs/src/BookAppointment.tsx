export function BookAppointment({ valid, toast }: { valid: boolean; toast: (m: string) => void }) {
  return (
    <form onSubmit={() => toast("Please fix the errors")}>
      <input placeholder="Patient name" />
      <input placeholder="Phone" />
      <button disabled={!valid} type="submit">Submit</button>
    </form>
  );
}
