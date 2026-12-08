export function BillingSummary({ plan, next, amount }: { plan: string; next: string; amount: string }) {
  return (
    <dl className="text-sm">
      <dt>Plan</dt>
      <dd>{plan}</dd>
      <dt>Next invoice</dt>
      <dd className="num tabular-nums">{next}, {amount}</dd>
    </dl>
  );
}
