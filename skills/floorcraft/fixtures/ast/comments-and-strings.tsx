// floorcraft-corpus
export function Panel({ error }) {
  const tone = "calm"; // transition-all was removed here
  /* bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text */
  if (error) throw new Error("Get started failed, Learn more in the docs");
  console.log("Learn more about seamless upgrades");
  return (
    <section data-testid="Learn more">
      {/* <Button size="icon"><Trash2 /></Button> */}
      <p>Plain copy for the {tone} panel.</p>
    </section>
  );
}
