import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Search, UserPlus, Edit, Trash2, MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { getDefaultUsersArray, saveUsersToStorage, getNextUserId, type DefaultUser } from '../../constants/users';
import { toast } from 'sonner';

export function UsersManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<DefaultUser | null>(null);
  const [editingUser, setEditingUser] = useState<DefaultUser | null>(null);
  const [newUser, setNewUser] = useState({
    name: '',
    password: '',
    document: '',
    email: '',
    role: '',
  });

  // Función para eliminar duplicados (por ID único)
  const removeDuplicates = (userList: DefaultUser[]): DefaultUser[] => {
    const seen = new Map<number, DefaultUser>();
    userList.forEach(user => {
      // Usar ID como clave única
      if (!seen.has(user.id)) {
        seen.set(user.id, user);
      }
    });
    return Array.from(seen.values());
  };

  // Usar los usuarios por defecto del sistema con estado local para permitir ediciones
  // Eliminar duplicados al inicializar
  const [users, setUsers] = useState<DefaultUser[]>(() => {
    const initialUsers = getDefaultUsersArray();
    return removeDuplicates(initialUsers);
  });
  
  // Función para actualizar usuarios y guardar en localStorage
  const updateUsers = (updatedUsers: DefaultUser[]) => {
    // Eliminar duplicados antes de guardar
    const uniqueUsers = removeDuplicates(updatedUsers);
    setUsers(uniqueUsers);
    saveUsersToStorage(uniqueUsers);
  };

  // Limpiar duplicados al cargar el componente
  useEffect(() => {
    const uniqueUsers = removeDuplicates(users);
    if (uniqueUsers.length !== users.length) {
      setUsers(uniqueUsers);
      saveUsersToStorage(uniqueUsers);
    }
  }, []); // Solo se ejecuta una vez al montar

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.document.includes(searchQuery) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar que el email no esté duplicado
    if (users.some(u => u.email === newUser.email)) {
      toast.error('Error', {
        description: 'El correo electrónico ya está registrado. Por favor, use otro.',
      });
      return;
    }
    
    // Generar username automático basado en el email (parte antes del @)
    const usernameFromEmail = newUser.email.split('@')[0];
    
    // Crear nuevo usuario
    const newUserData: DefaultUser = {
      id: getNextUserId(),
      username: usernameFromEmail, // Username generado automáticamente
      password: newUser.password,
      role: newUser.role as 'admin' | 'guard',
      name: newUser.name,
      document: newUser.document,
      email: newUser.email,
      status: 'active',
      lastAccess: new Date().toLocaleString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    
    // Agregar usuario y guardar
    const updatedUsers = [...users, newUserData];
    updateUsers(updatedUsers);
    
    setIsAddDialogOpen(false);
    setNewUser({ name: '', password: '', document: '', email: '', role: '' });
    
    toast.success('Usuario agregado', {
      description: `El usuario "${newUserData.name}" ha sido agregado exitosamente.`,
    });
  };

  const handleEditUser = (user: DefaultUser) => {
    // Crear una copia del usuario para editar
    setEditingUser({ ...user });
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      // Validar que el email no esté duplicado (excepto para el mismo usuario)
      const emailExists = users.some(u => 
        u.email.toLowerCase() === editingUser.email.toLowerCase() && u.id !== editingUser.id
      );
      
      if (emailExists) {
        toast.error('Error', {
          description: 'El correo electrónico ya está registrado. Por favor, use otro.',
        });
        return;
      }
      
      // Actualizar username automáticamente si cambió el email
      if (editingUser.email) {
        editingUser.username = editingUser.email.split('@')[0];
      }
      
      // Actualizar el usuario en el estado local y guardar en localStorage
      const updatedUsers = users.map(user => 
        user.id === editingUser.id ? editingUser : user
      );
      updateUsers(updatedUsers);
      
      setIsEditDialogOpen(false);
      setEditingUser(null);
      
      toast.success('Usuario actualizado', {
        description: `Los cambios del usuario "${editingUser.name}" han sido guardados exitosamente.`,
      });
    }
  };

  const handleDeleteClick = (user: DefaultUser) => {
    // Prevenir eliminar usuarios por defecto
    if (user.id === 1 || user.id === 2) {
      toast.error('No se puede eliminar', {
        description: 'Los usuarios por defecto del sistema no pueden ser eliminados.',
      });
      return;
    }
    
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) {
      console.log('No hay usuario para eliminar');
      return;
    }
    
    console.log('Intentando eliminar usuario:', userToDelete);
    
    // Doble verificación: no permitir eliminar usuarios por defecto
    if (userToDelete.id === 1 || userToDelete.id === 2) {
      toast.error('No se puede eliminar', {
        description: 'Los usuarios por defecto del sistema no pueden ser eliminados.',
      });
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
      return;
    }
    
    const userName = userToDelete.name;
    const userIdToDelete = userToDelete.id;
    
    console.log('Eliminando usuario con ID:', userIdToDelete);
    console.log('Usuarios actuales:', users.map(u => ({ id: u.id, name: u.name })));
    
    // Eliminar el usuario del estado y guardar
    const updatedUsers = users.filter(u => u.id !== userIdToDelete);
    
    console.log('Usuarios después de filtrar:', updatedUsers.map(u => ({ id: u.id, name: u.name })));
    
    if (updatedUsers.length === users.length) {
      toast.error('Error', {
        description: 'No se pudo eliminar el usuario. El usuario no fue encontrado.',
      });
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
      return;
    }
    
    updateUsers(updatedUsers);
    
    setIsDeleteDialogOpen(false);
    setUserToDelete(null);
    
    toast.success('Usuario eliminado', {
      description: `El usuario "${userName}" ha sido eliminado exitosamente.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col">
          <h2 className="text-2xl font-semibold">Gestión de Usuarios</h2>
          <p className="text-gray-500 mt-1">
            Administre los usuarios que tienen acceso al sistema
          </p>
        </div>
        {/* Botón de agregar usuario */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
              <UserPlus className="w-4 h-4" />
              Agregar Usuario
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Usuario</DialogTitle>
              <DialogDescription>
                Complete los datos del nuevo usuario del sistema
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddUser} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="new-name">Nombre Completo</Label>
                <Input
                  id="new-name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">Contraseña</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  required
                  placeholder="Contraseña para iniciar sesión"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-document">Documento</Label>
                <Input
                  id="new-document"
                  value={newUser.document}
                  onChange={(e) => setNewUser({...newUser, document: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-email">Correo Electrónico</Label>
                <Input
                  id="new-email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  required
                  placeholder="correo@ejemplo.com (se usará para iniciar sesión)"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-role">Rol</Label>
                <Select value={newUser.role} onValueChange={(value) => setNewUser({...newUser, role: value})}>
                  <SelectTrigger id="new-role">
                    <SelectValue placeholder="Seleccione un rol" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrador</SelectItem>
                    <SelectItem value="guard">Guarda</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setIsAddDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                  Agregar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col">
              <CardTitle className="text-xl">Usuarios del Sistema</CardTitle>
              <CardDescription className="mt-1">
                {filteredUsers.length} usuario{filteredUsers.length !== 1 ? 's' : ''} registrado{filteredUsers.length !== 1 ? 's' : ''}
              </CardDescription>
            </div>
            <div className="relative max-w-sm w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Buscar por nombre, documento o email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="align-middle">Nombre</TableHead>
                  <TableHead className="align-middle">Documento</TableHead>
                  <TableHead className="align-middle">Email</TableHead>
                  <TableHead className="align-middle text-center" style={{ width: '130px', minWidth: '130px' }}>Rol</TableHead>
                  <TableHead className="align-middle text-center" style={{ width: '90px', minWidth: '90px' }}>Estado</TableHead>
                  <TableHead className="align-middle" style={{ width: '150px', minWidth: '150px' }}>Último Acceso</TableHead>
                  <TableHead className="text-right align-middle" style={{ width: '80px', minWidth: '80px' }}>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user, index) => (
                  <TableRow key={`${user.id}-${user.username}-${index}`}>
                    <TableCell className="align-middle">{user.name}</TableCell>
                    <TableCell className="align-middle">{user.document}</TableCell>
                    <TableCell className="align-middle text-gray-600">{user.email}</TableCell>
                    <TableCell className="align-middle text-center" style={{ width: '130px', minWidth: '130px' }}>
                      <div className="flex justify-center">
                        <Badge 
                          variant="outline" 
                          style={{ width: '120px', minWidth: '120px', maxWidth: '120px' }}
                          className={`justify-center ${
                            user.role === 'admin' 
                              ? 'border-purple-200 bg-purple-50 text-purple-700' 
                              : 'border-blue-200 bg-blue-50 text-blue-700'
                          }`}
                        >
                        {user.role === 'admin' ? 'Administrador' : 'Guarda'}
                      </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="align-middle text-center" style={{ width: '90px', minWidth: '90px' }}>
                      <div className="flex justify-center">
                        <Badge 
                          style={{ width: '75px', minWidth: '75px', maxWidth: '75px' }}
                          className={`justify-center ${
                        user.status === 'active' 
                          ? 'bg-green-100 text-green-800 border-green-200' 
                          : 'bg-gray-100 text-gray-800 border-gray-200'
                          }`}
                        >
                        {user.status === 'active' ? 'Activo' : 'Inactivo'}
                      </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="align-middle text-gray-600 text-sm" style={{ width: '150px', minWidth: '150px' }}>{user.lastAccess}</TableCell>
                    <TableCell className="text-right align-middle" style={{ width: '80px', minWidth: '80px' }}>
                      <div className="flex justify-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            className="gap-2"
                            onClick={() => handleEditUser(user)}
                          >
                            <Edit className="w-4 h-4" />
                            Editar
                          </DropdownMenuItem>
                          {/* Solo mostrar opción de eliminar para usuarios creados (no por defecto) */}
                          {/* Los usuarios por defecto tienen IDs 1 y 2 */}
                          {!(user.id === 1 || user.id === 2) && (
                            <DropdownMenuItem 
                              className="gap-2 text-red-600"
                              onClick={(e) => {
                                e.preventDefault();
                                handleDeleteClick(user);
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                              Eliminar
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Diálogo de Edición */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
            <DialogDescription>
              Modifique los datos del usuario del sistema
            </DialogDescription>
          </DialogHeader>
          {editingUser && (
            <form onSubmit={handleSaveEdit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nombre Completo</Label>
                <Input
                  id="edit-name"
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({...editingUser, name: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-password">Contraseña</Label>
                <Input
                  id="edit-password"
                  type="password"
                  value={editingUser.password}
                  onChange={(e) => setEditingUser({...editingUser, password: e.target.value})}
                  required
                  placeholder="Contraseña para iniciar sesión"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-document">Documento</Label>
                <Input
                  id="edit-document"
                  value={editingUser.document}
                  onChange={(e) => setEditingUser({...editingUser, document: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Correo Electrónico</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({...editingUser, email: e.target.value})}
                  required
                  placeholder="correo@ejemplo.com (se usará para iniciar sesión)"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role">Rol</Label>
                <Select 
                  value={editingUser.role} 
                  onValueChange={(value) => setEditingUser({...editingUser, role: value as 'admin' | 'guard'})}
                >
                  <SelectTrigger id="edit-role">
                    <SelectValue placeholder="Seleccione un rol" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrador</SelectItem>
                    <SelectItem value="guard">Guarda</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status">Estado</Label>
                <Select 
                  value={editingUser.status} 
                  onValueChange={(value) => setEditingUser({...editingUser, status: value as 'active' | 'inactive'})}
                >
                  <SelectTrigger id="edit-status">
                    <SelectValue placeholder="Seleccione un estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Activo</SelectItem>
                    <SelectItem value="inactive">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1" 
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingUser(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                  Guardar Cambios
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmación para Eliminar */}
      <Dialog 
        open={isDeleteDialogOpen} 
        onOpenChange={(open) => {
          if (!open) {
            setIsDeleteDialogOpen(false);
            setUserToDelete(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar usuario?</DialogTitle>
            <DialogDescription asChild>
              {userToDelete && (
                <div className="space-y-2 mt-4">
                  <p>
                    Está a punto de eliminar el usuario <strong>"{userToDelete.name}"</strong>.
                  </p>
                  <p>
                    Esta acción no se puede deshacer. El usuario perderá acceso al sistema inmediatamente.
                  </p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setUserToDelete(null);
              }}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleConfirmDelete();
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
