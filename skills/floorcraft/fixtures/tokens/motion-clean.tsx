// floorcraft-corpus
export function Clean({ rows, delayMs, open }) {
  return (
    <div>
      <Dialog className="animate-in fade-in">one</Dialog>
      <div className="data-[state=open]:animate-in data-[state=open]:fade-in-0">a</div>
      <div className="data-[state=open]:animate-in data-[state=open]:fade-in-0">b</div>
      <div className="data-[state=open]:animate-in data-[state=open]:fade-in-0">c</div>
      <div className="data-[state=open]:animate-in data-[state=open]:fade-in-0">d</div>
      <p className="fade-in">x</p>
      <i style={{ animationDelay: "120ms" }} />
      <i style={{ transitionDelay: open ? "0ms" : "150ms" }} />
      <i style={{ animationDelay: `${delayMs}ms` }} />
      <motion.div transition={{ delay: 0.2 }} />
      <div className="enter-up">a single onboarding moment</div>
    </div>
  );
}
