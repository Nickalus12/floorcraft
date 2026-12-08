// floorcraft-corpus
const a = [title, company].filter(Boolean).join(" · "); /*flag*/
const b = parts.join(' • '); /*flag*/
const c = parts.join(`·`); /*flag*/
const d = parts.join("·"); /*flag*/
const e = parts.join(" &middot; "); /*flag*/
const f = `${count} left · ${done} done`; /*flag*/
const g = " · "; /*flag*/
export function Flagged() {
  return (
    <p>
      <span aria-hidden="true">·</span> {/*flag*/}
      <span>&middot;</span> {/*flag*/}
      <span aria-hidden>&bull;</span> {/*flag*/}
      <span>&#183;</span> {/*flag*/}
      {name} · {role} {/*flag*/}
      {" · "} {/*flag*/}
      <span>{/*flag-next*/}
        •
      </span>
    </p>
  );
}
