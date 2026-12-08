import styles from "./Runs.module.css";

const STATE = { queued: "Queued", running: "Running", passed: "Passed", failed: "Failed", cancelled: "Cancelled" } as const;

const minutes = (ms: number) => Math.floor(ms / 60000) + " min " + Math.round((ms % 60000) / 1000) + " s";

export function Runs({ runs }: { runs: { id: string; pipeline: string; branch: string; commit: string; durationMs: number; state: keyof typeof STATE; startedAt: Date }[] }) {
  return (
    <table className={styles.table}>
      <thead><tr><th>Pipeline</th><th>Branch</th><th>Commit</th><th>Duration</th><th>State</th><th>Started</th></tr></thead>
      <tbody>
        {runs.map((run) => (
          <tr className={run.state === "failed" ? styles.failed : undefined} key={run.id}>
            <td>{run.pipeline}</td><td>{run.branch}</td><td>{run.commit.slice(0, 7)}</td>
            <td className="num">{minutes(run.durationMs)}</td>
            <td>{STATE[run.state]}</td>
            <td>{run.startedAt.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
