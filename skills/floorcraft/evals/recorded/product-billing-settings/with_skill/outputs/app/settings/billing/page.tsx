export default function Billing({ plan, pending, cancel }: { plan: { name: string; seats: number; used: number }; pending: boolean; cancel: () => void }) {
  return (
    <main className="max-w-2xl p-6">
      <h1 className="text-lg font-medium">Billing</h1>
      <section>
        <h2>Plan</h2>
        <p>{plan.name}. <span className="num tabular-nums">{plan.used}</span> of <span className="num tabular-nums">{plan.seats}</span> seats used.</p>
      </section>
      <section>
        <h2>Invoices</h2>
        <ul><li>Nov 1, 2026, $240.00</li></ul>
      </section>
      <button className="text-sm underline" type="button">Cancel plan</button>
      <AlertDialog>
        <AlertDialogTitle>Cancel the {plan.name} plan?</AlertDialogTitle>
        <AlertDialogDescription>Access ends on the next invoice date.</AlertDialogDescription>
        <AlertDialogCancel>Keep plan</AlertDialogCancel>
        <AlertDialogAction disabled={pending} onClick={cancel}>{pending ? "Cancelling plan" : "Cancel plan"}</AlertDialogAction>
      </AlertDialog>
    </main>
  );
}
