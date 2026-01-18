
import { TableStatus, BilliardTable, Consumable, SystemConfig, Employee } from './types';

export const THEME = {
  GREEN: '#1DB954',
  NAVY: '#0F172A',
  YELLOW: '#FACC15',
  RED: '#DC2626',
  GRAY: '#6B7280',
};

export const INITIAL_CONFIG: SystemConfig = {
  billiardName: 'SIG-BILLAR ENTERPRIZE PRO',
  defaultRate: 120.00,
  pointsPerPeso: 0.1,
  taxRate: 16,
  currency: 'MXN',
  lowStockAlert: 10
};

export const INITIAL_TABLES: BilliardTable[] = Array.from({ length: 16 }, (_, i) => ({
  id: i + 1,
  name: `Mesa ${i + 1}`,
  status: TableStatus.FREE,
  ratePerHour: 120.00,
  totalPausedTime: 0,
  consumables: [],
}));

export const INITIAL_INVENTORY: Consumable[] = [
  { id: '1', name: 'Cerveza Artesanal 355ml', price: 65.00, cost: 28.00, stock: 48, minStock: 12, category: 'Bebidas' },
  { id: '2', name: 'Refresco Cola 600ml', price: 35.00, cost: 12.00, stock: 72, minStock: 24, category: 'Bebidas' },
  { id: '3', name: 'Hamburguesa Master', price: 145.00, cost: 55.00, stock: 30, minStock: 10, category: 'Cenas' },
  { id: '4', name: 'Papas Gajo XL', price: 85.00, cost: 22.00, stock: 40, minStock: 15, category: 'Snacks' },
];

export const INITIAL_EMPLOYEES: Employee[] = [
  { id: '1', name: 'Admin Master', role: 'ADMIN', pin: '1234', status: 'ACTIVE' },
  { id: '2', name: 'Cajero Principal', role: 'CAJERO', pin: '0000', status: 'ACTIVE' }
];
