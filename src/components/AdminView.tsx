import { useState } from 'react';
import { Button } from './ui/button';
import { LogOut, LayoutDashboard, Users, Upload, FileDown, Menu } from 'lucide-react';
import type { User } from '../App';
import { Dashboard } from './admin/Dashboard';
import { UsersManagement } from './admin/UsersManagement';
import { BulkUpload } from './admin/BulkUpload';
import { Reports } from './admin/Reports';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';

interface AdminViewProps {
  user: User;
  onLogout: () => void;
}

type AdminSection = 'dashboard' | 'users' | 'bulk-upload' | 'reports';

export function AdminView({ user, onLogout }: AdminViewProps) {
  const [currentSection, setCurrentSection] = useState<AdminSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard' as AdminSection, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users' as AdminSection, label: 'Usuarios', icon: Users },
    { id: 'bulk-upload' as AdminSection, label: 'Carga Masiva', icon: Upload },
    { id: 'reports' as AdminSection, label: 'Reportes', icon: FileDown },
  ];

  const renderContent = () => {
    switch (currentSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'users':
        return <UsersManagement />;
      case 'bulk-upload':
        return <BulkUpload />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  const SidebarContent = () => (
    <nav className="space-y-2">
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentSection === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              setCurrentSection(item.id);
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="outline" size="icon">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-6">
                <div className="mb-6">
                  <h2 className="text-lg">Menú</h2>
                </div>
                <SidebarContent />
              </SheetContent>
            </Sheet>
            
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl">Panel de Administración</h1>
              <p className="text-sm text-gray-500">Bienvenido, {user.name}</p>
            </div>
          </div>
          <Button onClick={onLogout} variant="outline" className="gap-2">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Cerrar Sesión</span>
          </Button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - Desktop */}
        <aside className="hidden lg:block w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-6">
          <SidebarContent />
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
