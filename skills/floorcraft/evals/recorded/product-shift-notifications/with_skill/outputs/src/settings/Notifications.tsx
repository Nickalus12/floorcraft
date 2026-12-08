import { useEffect, useState } from "react";

export function Notifications() {
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return (
    <form onChange={() => setDirty(true)}>
      <h2>Shift change alerts</h2>
      <fieldset><legend>Kitchen team</legend><label><input type="checkbox" /> Email when a shift is swapped</label></fieldset>
      {dirty ? <button type="submit">Save changes</button> : null}
    </form>
  );
}
