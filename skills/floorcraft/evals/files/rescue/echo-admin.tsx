import CountUp from "react-countup";
import { toast } from "sonner";

export function Home({ user, lists }: { user: { name: string }; lists: { id: string; zone: string; lines: number }[] }) {
  return (
    <div className="flex h-dvh">
      <nav className="w-56 border-r">
        <a href="/" aria-current="page">Pick lists</a>
        <a href="/receiving">Receiving</a>
      </nav>
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-2xl font-semibold">Pick lists</h1>
        <p className="text-sm text-gray-500">Manage all your pick lists in one place.</p>
        <h2 className="mt-4 text-lg">Welcome back, {user.name}</h2>
        <p>Here’s what’s happening today.</p>
        <div className="mt-6 rounded-lg border-l-4 border-sky-500 p-4">
          <CountUp end={lists.length} duration={1.5} /> open
        </div>
        <p className="mt-4">{lists.length} lists</p>
        <ul>
          {lists.map((list) => (
            <li key={list.id}>
              {list.zone} {list.lines}
            </li>
          ))}
        </ul>
        <button onClick={() => toast.success("Lists refreshed successfully!")}>Refresh</button>
      </main>
    </div>
  );
}
