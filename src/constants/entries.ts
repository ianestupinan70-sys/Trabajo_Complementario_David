export interface Entry {
  id: number;
  document: string;
  name: string;
  company?: string;
  email?: string;
  host?: string;
  purpose?: string;
  type: 'employee' | 'visitor';
  time: string;
  date: string;
  status: 'in' | 'out';
  registeredBy?: string; // Usuario que registró la entrada
}

const ENTRIES_STORAGE_KEY = 'sistema_entradas';

// Función para obtener todas las entradas
export const getEntries = (): Entry[] => {
  if (typeof window === 'undefined') return [];
  
  const stored = localStorage.getItem(ENTRIES_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }
  return [];
};

// Función para guardar una nueva entrada
export const saveEntry = (entry: Omit<Entry, 'id'>): Entry => {
  const entries = getEntries();
  const newId = entries.length > 0 ? Math.max(...entries.map(e => e.id)) + 1 : 1;
  
  const newEntry: Entry = {
    ...entry,
    id: newId
  };
  
  const updatedEntries = [...entries, newEntry];
  localStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(updatedEntries));
  
  return newEntry;
};

// Función para obtener entradas por rango de fechas
export const getEntriesByDateRange = (startDate: Date, endDate: Date): Entry[] => {
  const entries = getEntries();
  return entries.filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate >= startDate && entryDate <= endDate;
  });
};

// Función para obtener entradas por tipo
export const getEntriesByType = (type: 'employee' | 'visitor'): Entry[] => {
  return getEntries().filter(entry => entry.type === type);
};

// Función para obtener estadísticas
export const getEntryStats = () => {
  const entries = getEntries();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayEntries = entries.filter(entry => {
    const entryDate = new Date(entry.date);
    entryDate.setHours(0, 0, 0, 0);
    return entryDate.getTime() === today.getTime();
  });
  
  return {
    total: entries.length,
    today: todayEntries.length,
    employees: entries.filter(e => e.type === 'employee').length,
    visitors: entries.filter(e => e.type === 'visitor').length,
    todayEmployees: todayEntries.filter(e => e.type === 'employee').length,
    todayVisitors: todayEntries.filter(e => e.type === 'visitor').length
  };
};

