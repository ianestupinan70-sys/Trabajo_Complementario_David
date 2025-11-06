import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Users, UserCheck, UserPlus, Clock, TrendingUp, TrendingDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getEntries, getEntryStats, type Entry } from '../../constants/entries';

export function Dashboard() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [stats, setStats] = useState(getEntryStats());

  // Cargar entradas reales del sistema
  useEffect(() => {
    const loadEntries = () => {
      const allEntries = getEntries();
      // Ordenar por fecha y hora más reciente primero
      const sortedEntries = allEntries
        .sort((a, b) => {
          const dateA = new Date(`${a.date} ${a.time}`);
          const dateB = new Date(`${b.date} ${b.time}`);
          return dateB.getTime() - dateA.getTime();
        })
        .slice(0, 10); // Mostrar solo las 10 más recientes
      setEntries(sortedEntries);
      setStats(getEntryStats());
    };

    loadEntries();
    
    // Actualizar cada 5 segundos para ver entradas nuevas
    const interval = setInterval(loadEntries, 5000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const statsCards = [
    {
      title: 'Total Ingresos Hoy',
      value: stats.today.toString(),
      change: stats.today > 0 ? `+${stats.today}` : '0',
      trend: stats.today > 0 ? 'up' : 'down',
      icon: UserCheck,
      color: 'blue'
    },
    {
      title: 'Visitantes',
      value: stats.visitors.toString(),
      change: stats.todayVisitors > 0 ? `+${stats.todayVisitors} hoy` : '0 hoy',
      trend: stats.todayVisitors > 0 ? 'up' : 'down',
      icon: UserPlus,
      color: 'green'
    },
    {
      title: 'Empleados',
      value: stats.employees.toString(),
      change: stats.todayEmployees > 0 ? `+${stats.todayEmployees} hoy` : '0 hoy',
      trend: stats.todayEmployees > 0 ? 'up' : 'down',
      icon: Users,
      color: 'purple'
    },
    {
      title: 'Total Registros',
      value: stats.total.toString(),
      change: stats.today > 0 ? `+${stats.today} hoy` : '0 hoy',
      trend: stats.today > 0 ? 'up' : 'down',
      icon: Clock,
      color: 'orange'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl">Dashboard</h2>
        <p className="text-gray-500 mt-1">
          {currentTime.toLocaleDateString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })} - {currentTime.toLocaleTimeString('es-ES')}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`w-10 h-10 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 text-${stat.color}-600`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl">{stat.value}</div>
                <div className={`flex items-center gap-1 mt-1 text-sm ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendIcon className="w-4 h-4" />
                  <span>{stat.change}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Entries */}
      <Card>
        <CardHeader>
          <CardTitle>Entradas Recientes</CardTitle>
          <CardDescription>
            Registro en tiempo real de personas que han ingresado
          </CardDescription>
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No hay entradas registradas aún.</p>
              <p className="text-sm mt-2">Las entradas registradas desde la vista guarda aparecerán aquí.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      entry.type === 'employee' ? 'bg-blue-100' : 'bg-green-100'
                    }`}>
                      <Users className={`w-6 h-6 ${
                        entry.type === 'employee' ? 'text-blue-600' : 'text-green-600'
                      }`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{entry.name}</p>
                      <p className="text-xs text-gray-500">Doc: {entry.document}</p>
                      {entry.company && (
                        <p className="text-xs text-gray-400 mt-1">Empresa: {entry.company}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="outline" className="text-xs">
                      {entry.type === 'employee' ? 'Empleado' : 'Visitante'}
                    </Badge>
                    <div className="text-right">
                      <p className="text-sm font-medium">{entry.date}</p>
                      <p className="text-xs text-gray-500">{entry.time}</p>
                      <Badge className={`text-xs mt-1 ${
                        entry.status === 'in' 
                          ? 'bg-green-100 text-green-800 border-green-200' 
                          : 'bg-gray-100 text-gray-800 border-gray-200'
                      }`}>
                        {entry.status === 'in' ? 'Ingresó' : 'Salió'}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
