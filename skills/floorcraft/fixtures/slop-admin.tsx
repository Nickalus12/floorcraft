// floorcraft-corpus — this file is the failing fixture. Pass it directly to detect.
import { Bell } from "lucide-react";
import { IconBell } from "@tabler/icons-react";

export function SlopAdmin() {
  return (
    <section className="hero min-h-screen fade-in-up" style={{ background: "#F4F1EA", color: "#fff", borderColor: "#000" }}>
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      <p className="eyebrow text-xs uppercase tracking-widest text-indigo-400">Overview</p>
      <h1 className="font-['Inter']">
        Ship <em className="italic text-indigo-500">faster</em> today
      </h1>
      <p>A seamless next-generation workspace trusted by Jane Doe at Acme.</p>
      <p className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">Unlock your growth</p>
      <div className="backdrop-blur bg-white/30 rounded-3xl shadow-2xl">
        <div className="rounded-2xl border shadow-lg">
          <div className="rounded-xl border shadow-md">Nested metric</div>
        </div>
      </div>
      <p>Billing · Active · USD</p>
      <p>01 / 02</p>
      <div className="grid grid-cols-4">
        <article className="hover:-translate-y-1 transition-all">12</article>
        <article className="hover:-translate-y-1">7</article>
        <article className="fade-in-up">31</article>
        <article className="fade-in-up">4</article>
      </div>
      <div className="grid grid-cols-3">
        <div className="rounded-lg bg-indigo-100 p-3">🚀</div>
        <div className="rounded-lg bg-indigo-100 p-3">Icon</div>
        <div className="rounded-lg bg-indigo-100 p-3">Icon</div>
      </div>
      <button className="outline-none bg-indigo-600">
        <svg viewBox="0 0 16 16" />
      </button>
      <a className="font-mono uppercase tracking-wide">Learn more →</a>
      <span className="w-2 h-2 rounded-full bg-emerald-400" />
      <Sidebar variant="inset" />
      <SidebarInset />
      <a href="#">Dashboard</a>
      <p>name: "shadcn" email m@example.com</p>
      <div className="bg-gradient-to-t from-primary/5 to-card" />
      <input placeholder="Search invoices" onPaste={(event) => event.preventDefault()} />
      <div onClick={() => openInvoice(4280)}>Harbor & Pine</div>
      <a onClick={() => openInvoice(4280)} tabIndex={2}>Inspect</a>
      <button onClick={() => api.invoices.delete(4280)}>Delete invoice</button>
      <p style={{ transition: "width 200ms ease" }}>Loading</p>
      <p style={{ transition: "transform 400ms ease-in" }}>You're on the list</p>
      <h2>Welcome back, {user.name}</h2>
      <p>Here’s what’s happening today.</p>
      <CountUp end={queued} duration={1.2} />
      <button onClick={() => toast.success("Saved successfully!")}>Save</button>
      <h3>All caught up!</h3>
      <button onClick={() => toast.error("Oops, try again")}>Retry</button>
      <p>{rows.length} tickets</p>
      <div className="rounded-lg border-l-4 border-sky-500 p-4">Sync finished</div>
      <p>+20.1% from last month</p>
      <style>{`
        @keyframes float {
          from { transform: translateY(0); }
          to { transform: translateY(-6px); }
        }
        .display { font-family: Georgia, serif; color: #D97757; background: #0B0B0B; }
        .acid { color: #CCFF00; }
        .mono { font-family: "JetBrains Mono", monospace; }
        .dark { --paper: #17181a; --ink: #e8e6e1; }
      `}</style>
    </section>
  );
}
