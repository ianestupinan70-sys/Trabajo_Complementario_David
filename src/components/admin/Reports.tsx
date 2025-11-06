import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Download, FileText, CalendarIcon, TrendingUp } from 'lucide-react';
import { Badge } from '../ui/badge';
import { getEntries, getEntriesByType, getEntryStats } from '../../constants/entries';
import { getDefaultUsersArray } from '../../constants/users';

interface Report {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
}

export function Reports() {
  const [reportType, setReportType] = useState('');
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  const availableReports: Report[] = [
    {
      id: 'entries',
      name: 'Reporte de Ingresos',
      description: 'Listado completo de todas las personas que ingresaron',
      icon: TrendingUp,
      color: 'blue'
    },
    {
      id: 'visitors',
      name: 'Reporte de Visitantes',
      description: 'Registro de visitantes y códigos QR generados',
      icon: FileText,
      color: 'green'
    },
    {
      id: 'employees',
      name: 'Reporte de Empleados',
      description: 'Asistencia y registro de empleados',
      icon: FileText,
      color: 'purple'
    },
    {
      id: 'summary',
      name: 'Resumen Ejecutivo',
      description: 'Estadísticas generales y métricas consolidadas',
      icon: FileText,
      color: 'orange'
    }
  ];

  const recentReports = [
    {
      name: 'Ingresos - Octubre 2025',
      date: '2025-11-01',
      size: '2.3 MB',
      type: 'PDF'
    },
    {
      name: 'Visitantes - Última Semana',
      date: '2025-11-05',
      size: '1.8 MB',
      type: 'Excel'
    },
    {
      name: 'Resumen Ejecutivo - Q3 2025',
      date: '2025-10-15',
      size: '856 KB',
      type: 'PDF'
    },
    {
      name: 'Asistencia Empleados - Septiembre',
      date: '2025-10-01',
      size: '3.1 MB',
      type: 'Excel'
    }
  ];

  const handleGenerateReport = () => {
    // Simulación de generación de reporte
    console.log('Generando reporte:', { reportType, startDate, endDate });
  };

  const formatDate = (date: Date | undefined) => {
    if (!date) return 'Seleccionar fecha';
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleDownloadReport = (report: typeof recentReports[0]) => {
    const entries = getEntries();
    const users = getDefaultUsersArray();
    const stats = getEntryStats();
    const now = new Date();
    
    // Determinar qué tipo de reporte generar basándose en el nombre
    let content = '';
    let filename = '';
    let mimeType = 'text/csv;charset=utf-8;';
    
    if (report.name.includes('Ingresos')) {
      // Reporte de Ingresos - Todas las entradas
      const headers = ['ID', 'Fecha', 'Hora', 'Nombre', 'Documento', 'Tipo', 'Empresa', 'Email', 'Persona a Visitar', 'Motivo', 'Estado', 'Registrado Por'];
      const rows = entries.length > 0 
        ? entries.map(entry => [
            entry.id.toString(),
            entry.date,
            entry.time,
            entry.name,
            entry.document,
            entry.type === 'employee' ? 'Empleado' : 'Visitante',
            entry.company || 'N/A',
            entry.email || 'N/A',
            entry.host || 'N/A',
            entry.purpose || 'N/A',
            entry.status === 'in' ? 'Ingresó' : 'Salió',
            entry.registeredBy || 'Sistema'
          ])
        : [];
      
      content = [
        `REPORTE DE INGRESOS - ${report.name}`,
        `Generado el: ${now.toLocaleString('es-ES')}`,
        `Total de registros: ${entries.length}`,
        `Empleados: ${stats.employees} | Visitantes: ${stats.visitors}`,
        entries.length === 0 ? '\nNOTA: No hay entradas registradas en el sistema aún.' : '',
        '',
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      filename = `Reporte_Ingresos_${now.toISOString().split('T')[0]}.csv`;
      
    } else if (report.name.includes('Visitantes')) {
      // Reporte de Visitantes
      const visitorEntries = getEntriesByType('visitor');
      const headers = ['ID', 'Fecha', 'Hora', 'Nombre', 'Documento', 'Empresa', 'Email', 'Persona a Visitar', 'Motivo', 'Registrado Por'];
      const rows = visitorEntries.length > 0
        ? visitorEntries.map(entry => [
            entry.id.toString(),
            entry.date,
            entry.time,
            entry.name,
            entry.document,
            entry.company || 'N/A',
            entry.email || 'N/A',
            entry.host || 'N/A',
            entry.purpose || 'N/A',
            entry.registeredBy || 'Sistema'
          ])
        : [];
      
      content = [
        `REPORTE DE VISITANTES - ${report.name}`,
        `Generado el: ${now.toLocaleString('es-ES')}`,
        `Total de visitantes: ${visitorEntries.length}`,
        visitorEntries.length === 0 ? '\nNOTA: No hay visitantes registrados en el sistema aún.' : '',
        '',
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      filename = `Reporte_Visitantes_${now.toISOString().split('T')[0]}.csv`;
      
    } else if (report.name.includes('Empleados') || report.name.includes('Asistencia')) {
      // Reporte de Empleados
      const employeeEntries = getEntriesByType('employee');
      const headers = ['ID', 'Fecha', 'Hora', 'Nombre', 'Documento', 'Estado', 'Registrado Por'];
      const rows = employeeEntries.map(entry => [
        entry.id.toString(),
        entry.date,
        entry.time,
        entry.name,
        entry.document,
        entry.status === 'in' ? 'Ingresó' : 'Salió',
        entry.registeredBy || 'Sistema'
      ]);
      
      content = [
        `REPORTE DE EMPLEADOS - ${report.name}`,
        `Generado el: ${now.toLocaleString('es-ES')}`,
        `Total de registros de empleados: ${employeeEntries.length}`,
        '',
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      filename = `Reporte_Empleados_${now.toISOString().split('T')[0]}.csv`;
      
    } else if (report.name.includes('Resumen')) {
      // Resumen Ejecutivo - Incluye estadísticas y usuarios
      const statsHeaders = ['Métrica', 'Valor'];
      const statsRows = [
        ['Total de Entradas', stats.total.toString()],
        ['Entradas Hoy', stats.today.toString()],
        ['Total Empleados', stats.employees.toString()],
        ['Total Visitantes', stats.visitors.toString()],
        ['Empleados Hoy', stats.todayEmployees.toString()],
        ['Visitantes Hoy', stats.todayVisitors.toString()],
        ['Total Usuarios del Sistema', users.length.toString()]
      ];
      
      const userHeaders = ['ID', 'Nombre', 'Usuario', 'Rol', 'Email', 'Documento', 'Estado', 'Último Acceso'];
      const userRows = users.map(user => [
        user.id.toString(),
        user.name,
        user.username,
        user.role === 'admin' ? 'Administrador' : 'Guarda',
        user.email,
        user.document,
        user.status === 'active' ? 'Activo' : 'Inactivo',
        user.lastAccess
      ]);
      
      content = [
        `RESUMEN EJECUTIVO - ${report.name}`,
        `Generado el: ${now.toLocaleString('es-ES')}`,
        '',
        '=== ESTADÍSTICAS ===',
        statsHeaders.join(','),
        ...statsRows.map(row => row.map(cell => `"${cell}"`).join(',')),
        '',
        '=== USUARIOS DEL SISTEMA ===',
        userHeaders.join(','),
        ...userRows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      filename = `Resumen_Ejecutivo_${now.toISOString().split('T')[0]}.csv`;
    } else {
      // Reporte genérico
      content = `REPORTE: ${report.name}\nFecha: ${report.date}\nGenerado el: ${now.toLocaleString('es-ES')}\n\nTotal de entradas: ${entries.length}\nTotal de usuarios: ${users.length}`;
      filename = `${report.name.replace(/\s+/g, '_')}.csv`;
    }

    // Agregar BOM para Excel (UTF-8)
    const BOM = '\uFEFF';
    content = BOM + content;

    // Crear blob y descargar
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl">Reportes</h2>
        <p className="text-gray-500 mt-1">
          Genere y descargue reportes del sistema
        </p>
      </div>

      <Card>
            <CardHeader>
              <CardTitle>Reportes Recientes</CardTitle>
              <CardDescription>
                Acceda a reportes generados anteriormente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentReports.map((report, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm">{report.name}</p>
                        <p className="text-xs text-gray-500">
                          {report.date} • {report.size}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {report.type}
                      </Badge>
                      <Button 
                        size="icon" 
                        variant="ghost"
                        onClick={() => handleDownloadReport(report)}
                        title="Descargar reporte"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
    </div>
  );
}
