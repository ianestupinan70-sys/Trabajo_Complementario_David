import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { ShieldCheck } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import type { UserRole } from '../App';
import { findUserByCredentials } from '../constants/users';

interface LoginProps {
  onLogin: (role: UserRole, name: string) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Buscar el usuario que coincida con el email y contraseña
    const user = findUserByCredentials(email, password);

    if (user) {
      onLogin(user.role, user.name);
    } else {
      setError('Correo electrónico o contraseña incorrectos');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50 px-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-4 text-center pb-8">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <div>
            <CardTitle className="text-3xl">Sistema de Control de Acceso</CardTitle>
            <CardDescription className="mt-2">
              Ingrese sus credenciales para continuar
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input
                id="email"
                type="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                placeholder="Ingrese su contraseña"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                required
              />
            </div>
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
              Iniciar Sesión
            </Button>
            <div className="text-xs text-muted-foreground text-center space-y-1 pt-2">
              <p>Usuarios por defecto:</p>
              <p>Admin: admin@sistema.com / admin123</p>
              <p>Guarda: guarda@sistema.com / guarda123</p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
