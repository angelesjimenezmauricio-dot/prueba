
import React, { useState, useEffect, useCallback } from 'react';
import { TableStatus, BilliardTable, GlobalState, AuditEntry } from './types.ts';
import { INITIAL_TABLES, INITIAL_INVENTORY, INITIAL_CONFIG, INITIAL_EMPLOYEES } from './constants.ts';
import { ApiService } from './services/api.ts';
import TopNav from './components/TopNav.tsx';
import TableMap from './components/TableMap.tsx';
import POSPanel from './components/POSPanel.tsx';
import CashModule from './components/CashModule.tsx';
import InventoryPanel from './components/InventoryPanel.tsx';
import Dashboard from './components/Dashboard.tsx';
import Login from './components/Login.tsx';
import AuditLog from './components/AuditLog.tsx';
import ClientPanel from './components/ClientPanel.tsx';
import ReservationPanel from './components/ReservationPanel.tsx';
import ConfigPanel from './components/ConfigPanel.tsx';
import TableControlModal from './components/TableControlModal.tsx';
import ReportsPanel from './components/ReportsPanel.tsx';
import MaintenancePanel from './components/MaintenancePanel.tsx';
import AIConsultant from './components/AIConsultant.tsx';
import DocumentationPanel from './components/DocumentationPanel.tsx';
import EmployeePanel from './components/EmployeePanel.tsx';
import ExpensesPanel from './components/ExpensesPanel.tsx';
import SupplierPanel from './components/SupplierPanel.tsx';
import KardexPanel from './components/KardexPanel.tsx';
import LoyaltyPanel from './components/LoyaltyPanel.tsx';
import FolioExplorer from './components/FolioExplorer.tsx';
import FinancialSummary from './components/FinancialSummary.tsx';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedTable, setSelectedTable] = useState<BilliardTable | null>(null);
  const [notification, setNotification] = useState<{msg: string, type: 'success' | 'error' | 'warning'} | null>(null);
  const [dbStatus, setDbStatus] = useState<'LOCAL_SERVER' | 'EMBEDDED' | 'SYNCING' | 'ERROR'>('EMBEDDED');
  const [isLoading, setIsLoading] = useState(true);
  const [bootProgress, setBootProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  
  const [state, setState] = useState<GlobalState>({
    tables: INITIAL_TABLES,
    inventory: INITIAL_INVENTORY,
    kardex: [],
    providers: [
      { id: 'P1', name: 'Distribuidora Moctezuma', category: 'Bebidas', contact: '555-0192', rating: 5 },
      { id: 'P2', name: 'Alimentos del Centro', category: 'Snacks', contact: '555-0283', rating: 4 }
    ],
    cash: { isOpen: false, initialBalance: 0, movements: [] },
    clients: [],
    reservations: [],
    employees: INITIAL_EMPLOYEES,
    purchases: [],
    auditLog: [],
    config: INITIAL_CONFIG,
    lastFolio: 1000,
  });

  const showNotify = useCallback((msg: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const handleBackendCall = async (procedure: string, params: any) => {
    if (isProcessing) return;
    setIsProcessing(true);
    const prevStatus = dbStatus;
    setDbStatus('SYNCING');
    try {
      const enhancedParams = { ...params, user: currentUser?.name || 'SISTEMA' };
      const response = await ApiService.executeProcedure(procedure, enhancedParams, state);
      if (response.success) {
        setState(response.newState);
        showNotify(response.message || "Operación Completada");
        if (procedure === 'SP_PROCESAR_COBRO' || procedure === 'SP_TRASLADAR_MESA') {
          setSelectedTable(null);
          setIsTransferring(false);
        }
      }
    } catch (err: any) {
      showNotify(err.message || "Error de Kernel SQL", "error");
      setDbStatus('ERROR');
    } finally {
      setIsProcessing(false);
      setDbStatus(prevStatus);
    }
  };

  const addAudit = useCallback((action: string, details: string, severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO') => {
    const entry: AuditEntry = {
      id: 'AUDIT-' + Date.now(),
      timestamp: Date.now(),
      user: currentUser?.name || 'SISTEMA',
      action,
      details,
      severity
    };
    setState(prev => {
      const newState = { ...prev, auditLog: [entry, ...prev.auditLog].slice(0, 500) };
      ApiService.commit(newState);
      return newState;
    });
  }, [currentUser]);

  useEffect(() => {
    const boot = async () => {
      const steps = [10, 40, 70, 100];
      for (const p of steps) {
        setBootProgress(p);
        await new Promise(r => setTimeout(r, 80));
      }
      try {
        const data = await ApiService.getFullState();
        if (data) setState(data);
        const res = await fetch('http://localhost:3010/api/health').catch(() => null);
        if (res && res.ok) {
            const hData = await res.json();
            if (hData.status === 'CONNECTED') setDbStatus('LOCAL_SERVER');
        }
      } catch (e) {
        setDbStatus('EMBEDDED');
      } finally {
        setIsLoading(false);
      }
    };
    boot();
  }, []);

  useEffect(() => {
    setIsTransferring(false);
    setSelectedTable(null);
  }, [activeView]);

  const onTableSelect = useCallback((table: BilliardTable) => {
    if (isTransferring && selectedTable) {
      if (table.id === selectedTable.id) {
        setIsTransferring(false);
        setSelectedTable(null);
        return;
      }
      if (table.status !== TableStatus.FREE) {
        showNotify("Mesa ocupada. Elija una libre para el traslado.", "warning");
        return;
      }
      handleBackendCall('SP_TRASLADAR_MESA', { sourceId: selectedTable.id, targetId: table.id });
    } else {
      setSelectedTable(table);
    }
  }, [isTransferring, selectedTable, handleBackendCall, showNotify]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-[#020617] flex flex-col items-center justify-center p-10 font-sans">
        <div className="text-center space-y-10 max-w-md w-full">
          <div className="w-24 h-24 bg-blue-600 rounded-[35px] flex items-center justify-center mx-auto shadow-2xl animate-pulse">
            <i className="fa-solid fa-pool-8-ball text-5xl text-white"></i>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">SIG-BILLAR KERNEL</h2>
            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Iniciando Enlace de Persistencia Atómica</p>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${bootProgress}%` }}></div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <Login onLogin={(u) => {setCurrentUser(u); setIsAuthenticated(true);}} employees={state.employees} />;
  
  return (
    <div className="flex flex-col h-screen bg-[#0F172A] text-slate-200 font-sans overflow-hidden">
      <header className="h-20 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-10 shrink-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-600 shadow-lg">
            <i className="fa-solid fa-network-wired text-white"></i>
          </div>
          <div>
            <h1 className="text-lg font-black text-white uppercase leading-none tracking-tight">{state.config.billiardName}</h1>
            <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">
              OP: {currentUser?.name} | DB: {dbStatus}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-[8px] text-slate-500 font-black uppercase">Fondo en Bóveda</p>
            <p className="text-sm font-black text-emerald-500">
              {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(
                state.cash.initialBalance + state.cash.movements.reduce((a, b) => a + (b.type === 'IN' ? b.amount : -b.amount), 0)
              )}
            </p>
          </div>
          <button onClick={() => setIsAuthenticated(false)} className="bg-rose-600/10 text-rose-500 p-2.5 rounded-lg hover:bg-rose-600 hover:text-white transition">
             <i className="fa-solid fa-power-off"></i>
          </button>
        </div>
      </header>

      <TopNav activeView={activeView} setActiveView={setActiveView} />

      <main className="flex-1 overflow-y-auto p-8 relative no-scrollbar">
        <div className="max-w-7xl mx-auto">
          {activeView === 'dashboard' && <Dashboard state={state} />}
          {activeView === 'tables' && <TableMap state={state} onSelect={onTableSelect} />}
          {activeView === 'pos' && (
            <POSPanel 
              state={state} 
              setState={setState} 
              showNotify={showNotify} 
              addAudit={addAudit} 
              onDirectSale={(cart, total) => handleBackendCall('SP_REGISTRAR_VENTA_DIRECTA', { cart, total })} 
              onTableCharge={(tableId, cart) => handleBackendCall('SP_CARGAR_CONSUMO_MESA', { tableId, cart })}
            />
          )}
          {activeView === 'cash' && <CashModule state={state} setState={setState} showNotify={showNotify} addAudit={addAudit} />}
          {activeView === 'inventory' && <InventoryPanel state={state} setState={setState} addAudit={addAudit} />}
          {activeView === 'reports' && <ReportsPanel state={state} />}
          {activeView === 'ai' && <AIConsultant state={state} />}
          {activeView === 'clients' && <ClientPanel state={state} setState={setState} />}
          {activeView === 'reservations' && <ReservationPanel state={state} setState={setState} addAudit={addAudit} />}
          {activeView === 'audit' && <AuditLog state={state} />}
          {activeView === 'maintenance' && <MaintenancePanel state={state} setState={setState} addAudit={addAudit} showNotify={showNotify} onPurge={()=>{}} />}
          {activeView === 'config' && <ConfigPanel state={state} setState={setState} addAudit={addAudit} />}
          {activeView === 'documentation' && <DocumentationPanel />}
          {activeView === 'employees' && <EmployeePanel state={state} setState={setState} />}
          {activeView === 'expenses' && <ExpensesPanel state={state} setState={setState} />}
          {activeView === 'providers' && <SupplierPanel state={state} setState={setState} />}
          {activeView === 'kardex' && <KardexPanel state={state} />}
          {activeView === 'loyalty' && <LoyaltyPanel state={state} setState={setState} />}
          {activeView === 'folios' && <FolioExplorer state={state} />}
          {activeView === 'financial' && <FinancialSummary state={state} />}
        </div>
      </main>

      {notification && (
        <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[300] px-8 py-4 rounded-[20px] border shadow-2xl animate-in slide-in-from-bottom-10 duration-300 flex items-center gap-4 ${
          notification.type === 'success' ? 'bg-emerald-600 border-emerald-400 text-white' :
          notification.type === 'error' ? 'bg-rose-600 border-rose-400 text-white' :
          'bg-amber-500 border-amber-300 text-slate-900'
        }`}>
          <i className={`fa-solid ${notification.type === 'success' ? 'fa-check-circle' : 'fa-circle-exclamation'}`}></i>
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">{notification.msg}</span>
        </div>
      )}

      {selectedTable && !isTransferring && (
        <TableControlModal 
          table={state.tables.find(t => t.id === selectedTable.id) || selectedTable} 
          state={state} isProcessing={isProcessing} onClose={() => setSelectedTable(null)}
          onStart={() => handleBackendCall('SP_ABRIR_MESA', { tableId: selectedTable.id })}
          onPauseResume={() => handleBackendCall('SP_PAUSAR_REANUDAR', { tableId: selectedTable.id })}
          onStop={() => handleBackendCall('SP_CERRAR_MESA', { tableId: selectedTable.id })}
          onTransfer={() => setIsTransferring(true)}
          onCharge={(method, discount) => handleBackendCall('SP_PROCESAR_COBRO', { tableId: selectedTable.id, method, discount })}
        />
      )}
      
      {isTransferring && (
        <div className="fixed top-0 left-0 w-full h-full bg-blue-600/20 backdrop-blur-sm z-[100] flex items-center justify-center pointer-events-none">
          <div className="bg-blue-600 px-8 py-4 rounded-full shadow-2xl animate-bounce pointer-events-auto">
             <p className="text-white font-black uppercase text-xs tracking-[0.2em]">Seleccione Mesa de Destino</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
