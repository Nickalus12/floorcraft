// floorcraft-corpus
export function ReflexNegatives({ row }) {
  return (
    <div>
      <button className="outline-none focus-visible:ring-2" type="button">
        Save
      </button>
      <div className="shadow-[0_0_0_2px_var(--ring)]">Ring</div>
      <code className="font-mono">PO-20931</code>
      <span className="timer font-mono">00:12</span>
      <p className="text-sm">3 connected</p>
      <h1>Fleet</h1>
      <style>{`
        @font-face { font-family: "Inter"; src: url(inter.woff2); }
        :root { --paper: #fff; }
        :focus:not(:focus-visible) { outline: none; }
        [tabindex="-1"]:focus { outline: none; }
        .fade { mask-image: linear-gradient(#000, transparent); }
        .eyebrow { font-size: 12px; }
        h2:not(.eyebrow) { margin: 0; }
        .ring { box-shadow: 0 0 0 1px var(--line), 0 0 0 3px var(--focus); }
        @keyframes glow { from { box-shadow: 0 0 0 0 transparent; } }
        @media (prefers-reduced-motion: reduce) { * { animation: none; } }
      `}</style>
    </div>
  );
}
