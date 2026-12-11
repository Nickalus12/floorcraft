// floorcraft-corpus
export function TankCard() {
  return (
    <>
      <style>{`
        .tank { border-radius: 8px; background: var(--raised); }
        .tank[data-flag="temp"] { box-shadow: inset 0 0 0 1px var(--temp), 0 1px 2px rgba(0, 0, 0, 0.08); }
        .panel { border-radius: 6px; box-shadow: inset 4px 0 6px var(--shade), 0 1px 2px rgba(0, 0, 0, 0.08); }
      `}</style>
      <div className="tank" data-flag="temp">FV-01</div>
    </>
  );
}
