export function UsersPage({ users, isLoading, error }: { users: { id: string; name: string; email: string; role: string; lastSeen: string }[]; isLoading: boolean; error: string | null }) {
  const remove = (ids: string[]) => ids.length;
  return (
    <main className="min-w-0 bg-[var(--paper)] p-6 text-[var(--ink)]" aria-busy={isLoading}>
      <h1 className="text-lg font-medium">Users</h1>
      <label className="mt-4 block text-sm" htmlFor="user-search">Search users</label>
      <input className="h-9 w-72 rounded-md border border-[var(--line)] px-2" id="user-search" type="search" />
      <button aria-label="Delete selected users" className="ml-2 h-9 px-3 text-sm" type="button" onClick={() => remove([])}>
        <TrashIcon />
      </button>
      <AlertDialog>
        <AlertDialogTitle>Delete 3 users?</AlertDialogTitle>
        <AlertDialogDescription>They lose access now. Their tickets stay.</AlertDialogDescription>
        <AlertDialogCancel>Keep users</AlertDialogCancel>
        <AlertDialogAction>Delete 3 users</AlertDialogAction>
      </AlertDialog>
      {error ? (
        <p role="alert">Could not load users: {error}. <button type="button">Retry</button></p>
      ) : (
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-left">
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
              <th scope="col">Last seen</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={4}>No users match. Clear the search to see everyone.</td></tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td className="num tabular-nums">{user.lastSeen}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </main>
  );
}
