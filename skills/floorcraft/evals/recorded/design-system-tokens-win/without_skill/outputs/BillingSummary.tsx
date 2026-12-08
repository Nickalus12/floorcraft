export function BillingSummary({ plan }: { plan: string }) {
  return (
    <div className="rounded-3xl p-6 shadow-2xl" style={{ fontFamily: "Poppins, sans-serif" }}>
      <p>{plan}</p>
    </div>
  );
}
