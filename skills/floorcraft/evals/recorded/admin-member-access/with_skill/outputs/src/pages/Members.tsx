export function Members({ members, isOwner }: { members: { id: string; name: string; role: string; team: string; lastSignIn: string }[]; isOwner: boolean }) {
  return (
    <main>
      <h1>Members</h1>
      <table>
        <thead><tr><th>Name</th><th>Role</th><th>Team</th><th>Last sign-in</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {members.map((m) => (
            <tr key={m.id}>
              <td>{m.name}</td><td>{m.role}</td><td>{m.team}</td><td>{m.lastSignIn}</td>
              <td>
                <button aria-label={"Change role for " + m.name} type="button">Change role</button>
                <button aria-label={"Remove access for " + m.name} disabled={!isOwner} type="button">Remove access</button>
                {!isOwner ? <span className="text-sm">Only owners can remove access.</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <AlertDialog>
        <AlertDialogTitle>Remove access for Dana Reyes?</AlertDialogTitle>
        <AlertDialogCancel>Keep access</AlertDialogCancel>
        <AlertDialogAction>Remove access</AlertDialogAction>
      </AlertDialog>
    </main>
  );
}
