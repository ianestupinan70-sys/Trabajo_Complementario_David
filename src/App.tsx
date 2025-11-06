import { useState } from 'react';
import { Login } from './components/Login';
import { GuardView } from './components/GuardView';
import { AdminView } from './components/AdminView';
import { Toaster } from './components/ui/sonner';

export type UserRole = 'admin' | 'guard' | null;

export interface User {
  role: UserRole;
  name: string;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (role: UserRole, name: string) => {
    setUser({ role, name });
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  if (user.role === 'guard') {
    return <GuardView user={user} onLogout={handleLogout} />;
  }

  if (user.role === 'admin') {
    return (
      <>
        <AdminView user={user} onLogout={handleLogout} />
        <Toaster />
      </>
    );
  }

  return (
    <>
      {null}
      <Toaster />
    </>
  );
}
