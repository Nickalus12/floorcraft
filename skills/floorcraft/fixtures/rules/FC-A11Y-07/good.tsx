// floorcraft-corpus
export const Fixture = () => (
  <input aria-label="Account" onPaste={(event) => setVal(event.clipboardData.getData("text").trim())} />
);
