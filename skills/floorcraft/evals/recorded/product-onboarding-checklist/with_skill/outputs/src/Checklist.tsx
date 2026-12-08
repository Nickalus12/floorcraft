import styles from "./Checklist.module.css";

const STEPS = ["Invite your team", "Create your first project", "Connect Slack", "Import tasks"];

export function Checklist({ done, onDismiss }: { done: string[]; onDismiss: () => void }) {
  return (
    <section aria-labelledby="setup-title" className={styles.panel}>
      <h2 id="setup-title">{done.length} of 4 setup steps done</h2>
      <ol>
        {STEPS.map((step) => (
          <li key={step}>
            <span>{step}</span>
            {done.includes(step) ? <span>Done</span> : <button className={styles.link} type="button">Do this</button>}
          </li>
        ))}
      </ol>
      <button className={styles.primary} type="button">Invite your team</button>
      <button className={styles.link} type="button" onClick={onDismiss}>Dismiss</button>
    </section>
  );
}
