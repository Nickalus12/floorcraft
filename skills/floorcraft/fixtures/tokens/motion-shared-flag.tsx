// floorcraft-corpus
export function Flagged() {
  return (
    <section>
      <div /*flag*/ className="enter-up panel">a</div>
      <div className="enter-up panel">b</div>
      <div className={cx("enter-up", "panel")}>c</div>
    </section>
  );
}
