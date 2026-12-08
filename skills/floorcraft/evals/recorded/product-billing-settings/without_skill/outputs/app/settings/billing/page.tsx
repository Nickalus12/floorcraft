export default function Billing({ plan, cancel }: { plan: { name: string }; cancel: () => void }) {
  return (
    <main>
      <h1>Billing</h1>
      <p>{plan.name}</p>
      <button className="bg-red-600 px-4 py-2 text-white" onClick={cancel}>Cancel plan</button>
      <button className="bg-red-600 px-4 py-2 text-white">Update card</button>
    </main>
  );
}
