import type { UserRole } from '../App';

export interface DefaultUser {
  id: number;
  username: string;
  password: string;
  role: UserRole;
  name: string;
  document: string;
  email: string;
  status: 'active' | 'inactive';
  lastAccess: string;
}

export const DEFAULT_USERS: Record<string, DefaultUser> = {
  admin: {
    id: 1,
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    name: 'Administrador',
    document: '10000000',
    email: 'admin@sistema.com',
    status: 'active',
    lastAccess: new Date().toLocaleString('es-ES', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  },
  guard: {
    id: 2,
    username: 'guarda',
    password: 'guarda123',
    role: 'guard',
    name: 'Guarda',
    document: '20000000',
    email: 'guarda@sistema.com',
    status: 'active',
    lastAccess: new Date().toLocaleString('es-ES', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }
};

// Clave para localStorage
const USERS_STORAGE_KEY = 'sistema_usuarios';

// Función para obtener usuarios desde localStorage o usar los por defecto
const getUsersFromStorage = (): Record<string, DefaultUser> => {
  if (typeof window === 'undefined') return DEFAULT_USERS;
  
  const stored = localStorage.getItem(USERS_STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      // Si hay usuarios guardados, usar solo esos (no combinar para evitar duplicados)
      // Si el objeto guardado está vacío o no tiene usuarios, usar los por defecto
      const storedUsers = Object.values(parsed);
      if (storedUsers.length > 0) {
        return parsed;
      }
      return DEFAULT_USERS;
    } catch {
      return DEFAULT_USERS;
    }
  }
  return DEFAULT_USERS;
};

// Función para guardar usuarios en localStorage
export const saveUsersToStorage = (users: DefaultUser[]): void => {
  if (typeof window === 'undefined') return;
  
  // Convertir array a objeto usando ID como clave para preservar los IDs correctamente
  const usersObject: Record<string, DefaultUser> = {};
  users.forEach(user => {
    // Usar ID como clave principal para preservar la estructura
    usersObject[user.id.toString()] = user;
  });
  
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersObject));
};

// Función para obtener los usuarios como array (sin duplicados)
export const getDefaultUsersArray = (): DefaultUser[] => {
  const users = getUsersFromStorage();
  const usersArray = Object.values(users);
  
  // Eliminar duplicados basándose en el ID único y ordenar por ID
  const uniqueUsers = usersArray.filter((user, index, self) =>
    index === self.findIndex((u) => u.id === user.id)
  );
  
  // Ordenar por ID para mantener consistencia
  return uniqueUsers.sort((a, b) => a.id - b.id);
};

// Función para buscar usuario por credenciales (ahora por email)
export const findUserByCredentials = (email: string, password: string): DefaultUser | undefined => {
  const users = getUsersFromStorage();
  return Object.values(users).find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
};

// Función para obtener el siguiente ID disponible
export const getNextUserId = (): number => {
  const users = getDefaultUsersArray();
  if (users.length === 0) return 1;
  return Math.max(...users.map(u => u.id)) + 1;
};

