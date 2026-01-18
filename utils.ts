
import { BilliardTable, TableStatus } from './types';

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
};

export const calculateRentCost = (table: BilliardTable) => {
  if (!table.startTime) return 0;
  
  // Si la mesa ya está cerrada, devolvemos el costo persistido
  if (table.status === TableStatus.CLOSED && table.finalRentCost !== undefined) {
    return table.finalRentCost;
  }

  const now = table.closedAt || Date.now();
  const currentPauseOffset = table.pausedAt ? (now - table.pausedAt) : 0;
  
  const elapsedMs = now - table.startTime - table.totalPausedTime - currentPauseOffset;
  if (elapsedMs <= 0) return 0;
  
  const elapsedHours = elapsedMs / (1000 * 60 * 60);
  return Math.round(elapsedHours * table.ratePerHour * 100) / 100;
};

export const formatDuration = (ms: number) => {
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000) % 60;
  const m = Math.floor(ms / (1000 * 60)) % 60;
  const h = Math.floor(ms / (1000 * 60 * 60));
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export const getTableElapsedMs = (table: BilliardTable) => {
  if (!table.startTime) return 0;
  if (table.status === TableStatus.CLOSED && table.startTime && table.closedAt) {
      return table.closedAt - table.startTime - table.totalPausedTime;
  }
  const now = Date.now();
  const currentPauseOffset = table.pausedAt ? (now - table.pausedAt) : 0;
  return now - table.startTime - table.totalPausedTime - currentPauseOffset;
};
