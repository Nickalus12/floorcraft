export function Members({ members }: { members: { id: string; name: string }[] }) {
  return (
    <table>
      <tbody>
        {members.map((m) => (
          <tr key={m.id}><td>{m.name}</td><td><button>Edit</button><button disabled>Delete</button></td></tr>
        ))}
      </tbody>
    </table>
  );
}
