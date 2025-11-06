import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { LogOut, QrCode, UserPlus, Search, Camera } from 'lucide-react';
import type { User } from '../App';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { saveEntry, getEntries } from '../constants/entries';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface GuardViewProps {
  user: User;
  onLogout: () => void;
}

interface Visitor {
  document: string;
  name: string;
  company: string;
  time: string;
  qrExpiry: string;
}

// Lista de empleados simulados para el escaneo QR
const SIMULATED_EMPLOYEES = [
  { name: 'María González', document: 'CC-52345678', type: 'employee' as const },
  { name: 'Carlos Rodríguez', document: 'CC-62345679', type: 'employee' as const },
  { name: 'Ana Martínez', document: 'CC-72345680', type: 'employee' as const },
  { name: 'Luis Fernández', document: 'CC-82345681', type: 'employee' as const },
  { name: 'Laura Sánchez', document: 'CC-92345682', type: 'employee' as const },
  { name: 'Pedro López', document: 'CC-102345683', type: 'employee' as const },
  { name: 'Sofía Ramírez', document: 'CC-112345684', type: 'employee' as const },
  { name: 'Diego Torres', document: 'CC-122345685', type: 'employee' as const },
];

export function GuardView({ user, onLogout }: GuardViewProps) {
  const [searchDocument, setSearchDocument] = useState('');
  const [visitorForm, setVisitorForm] = useState({
    documentType: 'CC',
    document: '',
    name: '',
    company: '',
    email: '',
    purpose: ''
  });
  const [scanResult, setScanResult] = useState<string>('');
  const [generatedQR, setGeneratedQR] = useState<Visitor | null>(null);
  const [searchResult, setSearchResult] = useState<any>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchDocument) {
      // Buscar en las entradas registradas
      const entries = getEntries();
      const foundEntry = entries.find(entry => 
        entry.document.toLowerCase().includes(searchDocument.toLowerCase()) ||
        entry.name.toLowerCase().includes(searchDocument.toLowerCase())
      );
      
      if (foundEntry) {
        setSearchResult({
          document: foundEntry.document,
          name: foundEntry.name,
          company: foundEntry.company || 'N/A',
          status: foundEntry.status === 'in' ? 'Dentro' : 'Fuera',
          lastEntry: `${foundEntry.date} ${foundEntry.time}`,
          type: foundEntry.type === 'employee' ? 'Empleado' : 'Visitante'
        });
      } else {
        setSearchResult({
          document: searchDocument,
          name: 'No encontrado',
          company: 'N/A',
          status: 'No registrado',
          lastEntry: 'N/A',
          type: 'N/A'
        });
      }
    }
  };

  const handleRegisterVisitor = (e: React.FormEvent) => {
    e.preventDefault();
    // Registrar visitante
    const now = new Date();
    const expiry = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 horas
    
    const visitor: Visitor = {
      document: visitorForm.document,
      name: visitorForm.name,
      company: visitorForm.company,
      time: now.toLocaleString('es-ES'),
      qrExpiry: expiry.toLocaleString('es-ES')
    };
    
    // Guardar entrada en el sistema
    saveEntry({
      document: `${visitorForm.documentType}-${visitorForm.document}`,
      name: visitorForm.name,
      company: visitorForm.company || undefined,
      email: visitorForm.email || undefined,
      purpose: visitorForm.purpose || undefined,
      type: 'visitor',
      time: now.toLocaleTimeString('es-ES'),
      date: now.toISOString().split('T')[0],
      status: 'in',
      registeredBy: user.name
    });
    
    setGeneratedQR(visitor);
    
    // Limpiar formulario
    setVisitorForm({
      documentType: 'CC',
      document: '',
      name: '',
      company: '',
      email: '',
      purpose: ''
    });
  };

  const simulateScan = () => {
    // Simulación de escaneo QR - seleccionar un empleado aleatorio
    const now = new Date();
    const randomIndex = Math.floor(Math.random() * SIMULATED_EMPLOYEES.length);
    const selectedEmployee = SIMULATED_EMPLOYEES[randomIndex];
    
    // Guardar entrada de escaneo
    saveEntry({
      document: selectedEmployee.document,
      name: selectedEmployee.name,
      type: selectedEmployee.type,
      time: now.toLocaleTimeString('es-ES'),
      date: now.toISOString().split('T')[0],
      status: 'in',
      registeredBy: user.name
    });
    
    setScanResult(`Acceso autorizado - ${selectedEmployee.name} - Doc: ${selectedEmployee.document}`);
    setTimeout(() => setScanResult(''), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <QrCode className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl">Panel de Guarda</h1>
              <p className="text-sm text-gray-500">Bienvenido, {user.name}</p>
            </div>
          </div>
          <Button onClick={onLogout} variant="outline" className="gap-2">
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="scan" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-2xl mx-auto">
            <TabsTrigger value="scan" className="gap-2">
              <Camera className="w-4 h-4" />
              Escanear QR
            </TabsTrigger>
            <TabsTrigger value="register" className="gap-2">
              <UserPlus className="w-4 h-4" />
              Registrar Visitante
            </TabsTrigger>
            <TabsTrigger value="search" className="gap-2">
              <Search className="w-4 h-4" />
              Buscar
            </TabsTrigger>
          </TabsList>

          {/* Escanear QR */}
          <TabsContent value="scan">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle>Escanear Código QR</CardTitle>
                <CardDescription>
                  Escanee el código QR del visitante para registrar su entrada
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="aspect-square max-w-sm mx-auto bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                  <div className="text-center p-6">
                    <Camera className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">
                      Área de escaneo de cámara
                    </p>
                    <p className="text-sm text-gray-400 mt-2">
                      Coloque el código QR frente a la cámara
                    </p>
                  </div>
                </div>
                
                <Button 
                  onClick={simulateScan} 
                  className="w-full max-w-sm mx-auto block bg-blue-600 hover:bg-blue-700"
                >
                  Simular Escaneo
                </Button>

                {scanResult && (
                  <Alert className="max-w-sm mx-auto bg-green-50 border-green-200">
                    <AlertDescription className="text-green-800">
                      ✓ {scanResult}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Registrar Visitante */}
          <TabsContent value="register">
            <div className="flex justify-center">
              <div className="w-full max-w-2xl">
                <Card>
                  <CardHeader>
                    <CardTitle>Registrar Nuevo Visitante</CardTitle>
                    <CardDescription>
                      Complete el formulario para registrar un visitante manualmente
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                  <form onSubmit={handleRegisterVisitor} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="documentType">Tipo de Documento *</Label>
                        <Select
                          value={visitorForm.documentType}
                          onValueChange={(value) => setVisitorForm({...visitorForm, documentType: value})}
                        >
                          <SelectTrigger id="documentType">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="CC">Cédula de Ciudadanía</SelectItem>
                            <SelectItem value="CE">Cédula de Extranjería</SelectItem>
                            <SelectItem value="NIT">NIT</SelectItem>
                            <SelectItem value="PAS">Pasaporte</SelectItem>
                            <SelectItem value="TI">Tarjeta de Identidad</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="document">Número de Documento *</Label>
                        <Input
                          id="document"
                          placeholder="Ej: 12345678"
                          value={visitorForm.document}
                          onChange={(e) => setVisitorForm({...visitorForm, document: e.target.value})}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="name">Nombre Completo *</Label>
                      <Input
                        id="name"
                        placeholder="Ej: Juan Pérez"
                        value={visitorForm.name}
                        onChange={(e) => setVisitorForm({...visitorForm, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company">Empresa</Label>
                        <Input
                          id="company"
                          placeholder="Ej: ABC Consultores"
                          value={visitorForm.company}
                          onChange={(e) => setVisitorForm({...visitorForm, company: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="ejemplo@correo.com"
                          value={visitorForm.email}
                          onChange={(e) => setVisitorForm({...visitorForm, email: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="purpose">Motivo de la Visita</Label>
                      <Input
                        id="purpose"
                        placeholder="Reunión, entrega, visita técnica, etc."
                        value={visitorForm.purpose}
                        onChange={(e) => setVisitorForm({...visitorForm, purpose: e.target.value})}
                      />
                    </div>
                    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                      <UserPlus className="w-4 h-4 mr-2" />
                      Registrar Visitante
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {generatedQR && (
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Código QR Generado</CardTitle>
                    <CardDescription>
                      Válido por 2 horas desde su creación
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="aspect-square bg-white border-2 border-gray-200 rounded-lg flex items-center justify-center">
                      <div className="text-center p-6">
                        <QrCode className="w-32 h-32 mx-auto text-gray-800 mb-4" />
                        <p className="text-sm text-gray-600">
                          Código QR simulado
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Nombre:</span>
                        <span className="text-sm">{generatedQR.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Documento:</span>
                        <span className="text-sm">{generatedQR.document}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Empresa:</span>
                        <span className="text-sm">{generatedQR.company || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Generado:</span>
                        <span className="text-sm">{generatedQR.time}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Expira:</span>
                        <Badge variant="outline" className="text-xs">
                          {generatedQR.qrExpiry}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              </div>
            </div>
          </TabsContent>

          {/* Búsqueda */}
          <TabsContent value="search">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle>Buscar Persona</CardTitle>
                <CardDescription>
                  Ingrese el número de documento para buscar información
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <form onSubmit={handleSearch} className="flex gap-2">
                  <Input
                    placeholder="Número de documento"
                    value={searchDocument}
                    onChange={(e) => setSearchDocument(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    <Search className="w-4 h-4 mr-2" />
                    Buscar
                  </Button>
                </form>

                {searchResult && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg">{searchResult.name}</h3>
                        <p className="text-sm text-gray-500">Doc: {searchResult.document}</p>
                      </div>
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        {searchResult.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                      <div>
                        <p className="text-sm text-gray-600">Tipo</p>
                        <p className="text-sm">{searchResult.type}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Empresa</p>
                        <p className="text-sm">{searchResult.company}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Última Entrada</p>
                        <p className="text-sm">{searchResult.lastEntry}</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
