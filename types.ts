
export enum TableStatus {
  FREE = 'FREE',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  RESERVED = 'RESERVED',
  CLOSED = 'CLOSED' 
}

export interface Provider {
  id: string;
  name: string;
  contact: string;
  category: string;
  rating: number;
}

export interface KardexEntry {
  id: string;
  consumableId: string;
  type: 'IN' | 'OUT';
  quantity: number;
  reason: string;
  timestamp: number;
  prevStock: number;
  newStock: number;
}

export interface Consumable {
  id: string;
  name: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  category: string;
  providerId?: string;
}

export interface ConsumedItem {
  id: string;
  consumableId: string;
  name: string;
  quantity: number;
  price: number;
  timestamp: number;
}

export interface BilliardTable {
  id: number;
  name: string;
  status: TableStatus;
  ratePerHour: number;
  startTime?: number;
  pausedAt?: number;
  closedAt?: number;
  totalPausedTime: number; 
  consumables: ConsumedItem[];
  clientId?: string;
  lastTransferFrom?: number;
  finalRentCost?: number;
}

export interface CashMovement {
  id: string;
  type: 'IN' | 'OUT';
  concept: string;
  amount: number;
  timestamp: number;
  category: 'Renta/Consumo' | 'Gasto' | 'Ajuste' | 'Apertura' | 'Venta Directa' | 'Compra';
  folio?: number;
  method?: string;
}

export interface CashSession {
  isOpen: boolean;
  openedAt?: number;
  closedAt?: number;
  openedBy?: string;
  initialBalance: number;
  movements: CashMovement[];
}

export interface AuditEntry {
  id: string;
  timestamp: number;
  user: string;
  action: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  visits: number;
  totalSpent: number;
  points: number;
  tier: 'NORMAL' | 'VIP' | 'PLATINUM';
}

export interface Reservation {
  id: string;
  tableId: number;
  clientName: string;
  date: string;
  startTime: string;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
}

export interface Employee {
  id: string;
  name: string;
  role: 'ADMIN' | 'MESERO' | 'CAJERO';
  pin: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Purchase {
  id: string;
  provider: string;
  items: { name: string; qty: number; cost: number }[];
  total: number;
  timestamp: number;
}

export interface SystemConfig {
  billiardName: string;
  defaultRate: number;
  pointsPerPeso: number;
  taxRate: number;
  currency: string;
  lowStockAlert: number;
}

export interface GlobalState {
  tables: BilliardTable[];
  inventory: Consumable[];
  kardex: KardexEntry[];
  providers: Provider[];
  cash: CashSession;
  clients: Client[];
  reservations: Reservation[];
  employees: Employee[];
  purchases: Purchase[];
  auditLog: AuditEntry[];
  config: SystemConfig;
  lastFolio: number;
}
