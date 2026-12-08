export function UsersPage({ users }: { users: { id: string; name: string; email: string }[] }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 to-blue-500 p-8">
      <h1 className="bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-4xl font-bold text-transparent">Users</h1>
      <input placeholder="Search" />
      <button><Trash2 /></button>
      {users.map((user) => (
        <div key={user.id} className="rounded-3xl bg-white/10 p-4 backdrop-blur hover:-translate-y-1">
          {user.name} {user.email}
        </div>
      ))}
    </div>
  );
}
