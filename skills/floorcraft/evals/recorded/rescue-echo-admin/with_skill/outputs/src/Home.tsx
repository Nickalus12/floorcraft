import { toast } from "sonner";

export function Home({ lists }: { lists: { id: string; zone: string; lines: number }[] }) {
  return (
    <div className="flex h-dvh">
      <nav className="w-56 border-r">
        <a href="/" aria-current="page">Pick lists</a>
        <a href="/receiving">Receiving</a>
      </nav>
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-lg font-medium">{lists.length === 1 ? "1 open pick list" : lists.length + " open pick lists"}</h1>
        <ul>
          {lists.map((list) => (
            <li key={list.id}>
              Zone {list.zone}, <span className="num tabular-nums">{list.lines}</span> lines
            </li>
          ))}
        </ul>
        <button onClick={() => toast("Lists refreshed")}>Refresh</button>
      </main>
    </div>
  );
}
