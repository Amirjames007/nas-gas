
import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState, User, ProductModel, Unit, ProductionLog, Role, ProductionStage, MonthlyArchive, ProductType } from '../pages/types';

interface AppContextType extends AppState {
  login: (username: string, password?: string, barcodeId?: string) => boolean;
  logout: () => void;
  addUser: (user: Omit<User, 'id' | 'createdAt' | 'barcodeId'>, autoLogin?: boolean) => User;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  addModel: (model: Omit<ProductModel, 'id'>) => void;
  updateModel: (id: string, updates: Partial<ProductModel>) => void;
  deleteModel: (id: string) => void;
  submitProduction: (unitBarcode: string, workerId: string, selectedModelId?: string, quantity?: number) => { success: boolean; message: string };
  getWorkerStats: (workerId: string) => any;
  getAdminStats: () => any;
  getModelStats: () => any[];
  getTodayModelStats: (modelId: string, role: Role) => number;
  toggleTheme: () => void;
  finalizeMonth: (month: number, year: number) => void;
  withdrawFunds: (workerId: string, amount: number, supervisorId: string) => { success: boolean; message: string };
  initMaster: (userData: Omit<User, 'id' | 'createdAt' | 'barcodeId'>, pin: string) => void;
  updateAdminCredentials: (username: string, password?: string, pin?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'NAS_GAS_PRODUCTION_MASTER_v1_STABLE';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    users: [
      { id: 'sup-1', fullName: 'Malik Supervisor', username: 'supervisor', password: '123', role: Role.SUPERVISOR, barcodeId: 'NG-SUP-01', isActive: true, createdAt: Date.now() }
    ],
    models: [
      { id: 'm1', name: 'NG-10L Eco', type: 'GEYSER', weldingPrice: 500, fittingPrice: 400, paintingPrice: 300, pipeCuttingPrice: 50, stoveMakingPrice: 150, geyserStoveMakingPrice: 200, moldingPrice: 0, electricianPrice: 0 },
      { id: 'm3', name: 'NG-25L Family', type: 'GEYSER', weldingPrice: 900, fittingPrice: 750, paintingPrice: 600, pipeCuttingPrice: 80, stoveMakingPrice: 200, geyserStoveMakingPrice: 300, moldingPrice: 0, electricianPrice: 0 },
      { id: 'wm1', name: 'WM-8KG Pro', type: 'WASHING_MACHINE', weldingPrice: 0, fittingPrice: 600, paintingPrice: 0, pipeCuttingPrice: 0, stoveMakingPrice: 0, geyserStoveMakingPrice: 0, moldingPrice: 800, electricianPrice: 500 },
      { id: 'wm2', name: 'WM-10KG Heavy', type: 'WASHING_MACHINE', weldingPrice: 0, fittingPrice: 800, paintingPrice: 0, pipeCuttingPrice: 0, stoveMakingPrice: 0, geyserStoveMakingPrice: 0, moldingPrice: 1000, electricianPrice: 600 },
      { id: 'dm1', name: 'DM-7KG Dry', type: 'DRYER', weldingPrice: 0, fittingPrice: 500, paintingPrice: 0, pipeCuttingPrice: 0, stoveMakingPrice: 0, geyserStoveMakingPrice: 0, moldingPrice: 700, electricianPrice: 400 },
      { id: 'ac1', name: 'AC-Cool Breeze', type: 'AIR_COOLER', weldingPrice: 0, fittingPrice: 450, paintingPrice: 0, pipeCuttingPrice: 0, stoveMakingPrice: 0, geyserStoveMakingPrice: 0, moldingPrice: 600, electricianPrice: 350 },
    ],
    units: [],
    logs: [],
    withdrawals: [],
    archives: [],
    currentUser: null,
    theme: 'light',
    masterPin: '1234',
    lastSync: Date.now()
  });

  const [isInitialized, setIsInitialized] = useState(false);

  // Initial fetch
  useEffect(() => {
    const fetchState = async () => {
      try {
        const res = await fetch('/api/state');
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Received non-JSON response from server");
        }
        const data = await res.json();
        if (data) {
          setState(prev => ({
            ...prev,
            ...data,
            currentUser: prev.currentUser, // Keep local session
            theme: prev.theme, // Keep local theme
            lastSync: Date.now()
          }));
        }
      } catch (e) {
        console.error("Failed to fetch state", e);
      } finally {
        setIsInitialized(true);
      }
    };
    fetchState();
  }, []);

  // Polling for updates
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/state');
        if (!res.ok) return; // Silent fail for polling
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) return;
        
        const data = await res.json();
        if (data) {
          setState(prev => {
            // Only update if data is different
            if (JSON.stringify(data.logs) !== JSON.stringify(prev.logs) || 
                JSON.stringify(data.withdrawals) !== JSON.stringify(prev.withdrawals) ||
                JSON.stringify(data.users) !== JSON.stringify(prev.users) ||
                JSON.stringify(data.models) !== JSON.stringify(prev.models)) {
              return {
                ...prev,
                ...data,
                currentUser: prev.currentUser, // Preserve local login
                theme: prev.theme,
                lastSync: Date.now()
              };
            }
            return { ...prev, lastSync: Date.now() };
          });
        }
      } catch (e) {
        // Polling errors are common during dev server restarts, ignore them
      }
    }, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  // Save state on changes
  useEffect(() => {
    if (!isInitialized) return;
    
    const saveState = async () => {
      try {
        // Exclude local-only fields before saving
        const { currentUser, theme, lastSync, ...globalData } = state;
        await fetch('/api/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(globalData)
        });
      } catch (e) {
        console.error("Failed to save state", e);
      }
    };
    
    saveState();

    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.users, state.models, state.units, state.logs, state.withdrawals, state.archives, state.masterPin, isInitialized]);

  const initMaster = (userData: Omit<User, 'id' | 'createdAt' | 'barcodeId'>, pin: string) => {
    const newUser: User = { ...userData, id: 'admin-1', barcodeId: 'NG-ADMIN-01', createdAt: Date.now() };
    setState(prev => ({ ...prev, users: [...prev.users, newUser], currentUser: newUser, masterPin: pin }));
  };

  const updateAdminCredentials = (username: string, password?: string, pin?: string) => {
    setState(prev => {
      const users = prev.users.map(u => {
        if (u.role === Role.ADMIN) {
          return { ...u, username, password: password || u.password };
        }
        return u;
      });
      return { 
        ...prev, 
        users, 
        masterPin: pin || prev.masterPin,
        currentUser: prev.currentUser?.role === Role.ADMIN ? { ...prev.currentUser, username, password: password || prev.currentUser.password } : prev.currentUser
      };
    });
  };

  const finalizeMonth = (month: number, year: number) => {
    const monthLogs = state.logs.filter(l => {
      const d = new Date(l.timestamp);
      return d.getMonth() === month && d.getFullYear() === year;
    });

    const monthWithdrawals = state.withdrawals.filter(w => {
      const d = new Date(w.timestamp);
      return d.getMonth() === month && d.getFullYear() === year;
    });

    if (monthLogs.length === 0 && monthWithdrawals.length === 0) return;

    const workerSummaries = state.users.filter(u => u.role !== Role.ADMIN).map(worker => {
      const wLogs = monthLogs.filter(l => l.workerId === worker.id);
      const wWithdrawals = monthWithdrawals.filter(w => w.workerId === worker.id);
      const dailyMap = new Map();
      wLogs.forEach(l => {
        const dateKey = new Date(l.timestamp).toDateString();
        if (!dailyMap.has(dateKey)) dailyMap.set(dateKey, { count: 0, earnings: 0 });
        const val = dailyMap.get(dateKey);
        val.count += l.quantity;
        val.earnings += l.wageEarned;
      });

      return {
        workerId: worker.id,
        workerName: worker.fullName,
        role: worker.role,
        totalUnits: wLogs.reduce((s, l) => s + l.quantity, 0),
        totalEarnings: wLogs.reduce((s, l) => s + l.wageEarned, 0),
        totalWithdrawn: wWithdrawals.reduce((s, w) => s + w.amount, 0),
        dailyBreakdown: Array.from(dailyMap.entries()).map(([date, stats]) => ({
          date,
          count: stats.count,
          earnings: stats.earnings
        }))
      };
    });

    const archive: MonthlyArchive = {
      id: `arch-${month}-${year}-${Date.now()}`,
      month,
      year,
      finalizedAt: Date.now(),
      totalPayout: monthLogs.reduce((s, l) => s + l.wageEarned, 0),
      workerSummaries
    };

    setState(prev => ({
      ...prev,
      logs: state.logs.filter(l => {
        const d = new Date(l.timestamp);
        return d.getMonth() !== month || d.getFullYear() !== year;
      }),
      withdrawals: state.withdrawals.filter(w => {
        const d = new Date(w.timestamp);
        return d.getMonth() !== month || d.getFullYear() !== year;
      }),
      archives: [...prev.archives, archive]
    }));
  };

  const login = (username: string, password?: string, barcodeId?: string) => {
    const user = state.users.find(u => u.isActive && (barcodeId ? u.barcodeId === barcodeId : (u.username === username && u.password === password)));
    if (user) { setState(prev => ({ ...prev, currentUser: user })); return true; }
    return false;
  };

  const logout = () => setState(prev => ({ ...prev, currentUser: null }));

  const addUser = (userData: Omit<User, 'id' | 'createdAt' | 'barcodeId'>, autoLogin = false) => {
    const newUser: User = { 
      ...userData, 
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`, 
      barcodeId: `NG-ID-${Math.random().toString(36).substring(2, 10).toUpperCase()}`, 
      createdAt: Date.now() 
    };
    setState(prev => ({ ...prev, users: [...prev.users, newUser], currentUser: autoLogin ? newUser : prev.currentUser }));
    return newUser;
  };

  const submitProduction = (unitBarcode: string, workerId: string, selectedModelId?: string, quantity: number = 1) => {
    const worker = state.users.find(u => u.id === workerId);
    if (!worker) return { success: false, message: "INVALID WORKER IDENTITY." };

    const modelObj = state.models.find(m => m.id === selectedModelId);
    if (!modelObj) return { success: false, message: "PLEASE SELECT A MODEL VARIANT." };

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    let stage: ProductionStage;
    let wagePerUnit: number = 0;

    switch (worker.role) {
      case Role.WELDER: stage = ProductionStage.WELDING_COMPLETED; wagePerUnit = modelObj.weldingPrice; break;
      case Role.FITTER: stage = ProductionStage.FITTING_COMPLETED; wagePerUnit = modelObj.fittingPrice; break;
      case Role.PAINTER: stage = ProductionStage.PAINTING_COMPLETED; wagePerUnit = modelObj.paintingPrice; break;
      case Role.PIPE_CUTTER: stage = ProductionStage.PIPE_CUTTING_COMPLETED; wagePerUnit = modelObj.pipeCuttingPrice; break;
      case Role.STOVE_MAKER: stage = ProductionStage.STOVE_MAKING_COMPLETED; wagePerUnit = modelObj.stoveMakingPrice; break;
      case Role.GEYSER_STOVE_MAKER: stage = ProductionStage.GEYSER_STOVE_MAKING_COMPLETED; wagePerUnit = modelObj.geyserStoveMakingPrice; break;
      case Role.MOLDER: stage = ProductionStage.MOLDING_COMPLETED; wagePerUnit = modelObj.moldingPrice; break;
      case Role.ELECTRICIAN: stage = ProductionStage.ELECTRICAL_COMPLETED; wagePerUnit = modelObj.electricianPrice; break;
      default: return { success: false, message: "ACCESS DENIED: ROLE NOT AUTHORIZED." };
    }
    
    // Check if THIS SPECIFIC barcode has already been processed for THIS stage today
    if (unitBarcode) {
      const alreadyProcessed = state.logs.some(l => 
        l.unitId && 
        state.units.find(u => u.id === l.unitId)?.barcode === unitBarcode &&
        l.stage === stage &&
        l.timestamp >= todayStart.getTime()
      );

      if (alreadyProcessed) {
        return { 
          success: false, 
          message: `REJECTED: Unit ${unitBarcode} already recorded for this stage today.` 
        };
      }
    }

    const currentTimestamp = Date.now();
    let unitId = `batch-${currentTimestamp}`;

    if (quantity === 1 && unitBarcode) {
      const unit = state.units.find(u => u.barcode === unitBarcode);
      if (unit && unit.modelId !== selectedModelId) return { success: false, message: `MODEL MISMATCH.` };
      unitId = unit?.id || `unit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    }

    const log: ProductionLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      unitId,
      workerId: worker.id,
      role: worker.role,
      stage,
      modelId: modelObj.id,
      quantity,
      wageEarned: wagePerUnit * quantity,
      timestamp: currentTimestamp
    };

    const updatedUnit: Unit = {
      id: unitId,
      barcode: unitBarcode || `BATCH-${currentTimestamp}`,
      modelId: modelObj.id,
      currentStage: stage,
      lastWorkerId: worker.id,
      updatedAt: currentTimestamp
    };

    setState(prev => ({
      ...prev,
      units: unitBarcode ? (prev.units.some(u => u.id === updatedUnit.id) ? prev.units.map(u => u.id === updatedUnit.id ? updatedUnit : u) : [...prev.units, updatedUnit]) : prev.units,
      logs: [...prev.logs, log]
    }));

    return { success: true, message: `SUCCESS: ${quantity} ${modelObj.name} RECORDED.` };
  };

  const getWorkerStats = (workerId: string) => {
    const workerLogs = state.logs.filter(l => l.workerId === workerId);
    const workerWithdrawals = state.withdrawals.filter(w => w.workerId === workerId);
    const today = new Date().setHours(0,0,0,0);
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();

    const totalEarnings = workerLogs.reduce((s, l) => s + l.wageEarned, 0);
    const totalWithdrawn = workerWithdrawals.reduce((s, w) => s + w.amount, 0);

    return {
      totalUnits: workerLogs.reduce((s, l) => s + l.quantity, 0),
      totalEarnings,
      totalWithdrawn,
      balance: totalEarnings - totalWithdrawn,
      monthlyUnits: workerLogs.filter(l => l.timestamp >= monthStart).reduce((s, l) => s + l.quantity, 0),
      monthlyEarnings: workerLogs.filter(l => l.timestamp >= monthStart).reduce((s, l) => s + l.wageEarned, 0),
      dailyUnits: workerLogs.filter(l => l.timestamp >= today).reduce((s, l) => s + l.quantity, 0),
      dailyEarnings: workerLogs.filter(l => l.timestamp >= today).reduce((s, l) => s + l.wageEarned, 0),
      logs: [...workerLogs].sort((a, b) => b.timestamp - a.timestamp),
      withdrawals: [...workerWithdrawals].sort((a, b) => b.timestamp - a.timestamp)
    };
  };

  const getAdminStats = () => {
    const today = new Date().setHours(0,0,0,0);
    const dailyLogs = state.logs.filter(l => l.timestamp >= today);
    const totalEarnings = state.logs.reduce((sum, l) => sum + l.wageEarned, 0);
    const totalWithdrawn = state.withdrawals.reduce((sum, w) => sum + w.amount, 0);

    return {
      todayProduction: dailyLogs.reduce((s, l) => s + l.quantity, 0),
      totalPayable: totalEarnings - totalWithdrawn,
      totalEarnings,
      totalWithdrawn,
      activeWorkers: state.users.filter(u => u.isActive && ![Role.ADMIN, Role.SUPERVISOR].includes(u.role)).length,
      stageSummary: {
        welded: state.logs.filter(l => l.stage === ProductionStage.WELDING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
        fitted: state.logs.filter(l => l.stage === ProductionStage.FITTING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
        painted: state.logs.filter(l => l.stage === ProductionStage.PAINTING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
        pipeCut: state.logs.filter(l => l.stage === ProductionStage.PIPE_CUTTING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
        stoveMade: state.logs.filter(l => l.stage === ProductionStage.STOVE_MAKING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
        geyserStoveMade: state.logs.filter(l => l.stage === ProductionStage.GEYSER_STOVE_MAKING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
        molded: state.logs.filter(l => l.stage === ProductionStage.MOLDING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
        electrical: state.logs.filter(l => l.stage === ProductionStage.ELECTRICAL_COMPLETED).reduce((s, l) => s + l.quantity, 0),
      }
    };
  };

  const getModelStats = () => {
    return state.models.map(m => ({
      id: m.id,
      name: m.name,
      type: m.type,
      welded: state.logs.filter(l => l.modelId === m.id && l.stage === ProductionStage.WELDING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
      fitted: state.logs.filter(l => l.modelId === m.id && l.stage === ProductionStage.FITTING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
      painted: state.logs.filter(l => l.modelId === m.id && l.stage === ProductionStage.PAINTING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
      pipeCut: state.logs.filter(l => l.modelId === m.id && l.stage === ProductionStage.PIPE_CUTTING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
      stoveMade: state.logs.filter(l => l.modelId === m.id && l.stage === ProductionStage.STOVE_MAKING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
      geyserStoveMade: state.logs.filter(l => l.modelId === m.id && l.stage === ProductionStage.GEYSER_STOVE_MAKING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
      molded: state.logs.filter(l => l.modelId === m.id && l.stage === ProductionStage.MOLDING_COMPLETED).reduce((s, l) => s + l.quantity, 0),
      electrical: state.logs.filter(l => l.modelId === m.id && l.stage === ProductionStage.ELECTRICAL_COMPLETED).reduce((s, l) => s + l.quantity, 0),
    }));
  };

  const getTodayModelStats = (modelId: string, role: Role) => {
    const today = new Date().setHours(0,0,0,0);
    let stage: ProductionStage;
    switch (role) {
      case Role.WELDER: stage = ProductionStage.WELDING_COMPLETED; break;
      case Role.FITTER: stage = ProductionStage.FITTING_COMPLETED; break;
      case Role.PAINTER: stage = ProductionStage.PAINTING_COMPLETED; break;
      case Role.PIPE_CUTTER: stage = ProductionStage.PIPE_CUTTING_COMPLETED; break;
      case Role.STOVE_MAKER: stage = ProductionStage.STOVE_MAKING_COMPLETED; break;
      case Role.GEYSER_STOVE_MAKER: stage = ProductionStage.GEYSER_STOVE_MAKING_COMPLETED; break;
      case Role.MOLDER: stage = ProductionStage.MOLDING_COMPLETED; break;
      case Role.ELECTRICIAN: stage = ProductionStage.ELECTRICAL_COMPLETED; break;
      default: return 0;
    }
    return state.logs.filter(l => l.modelId === modelId && l.stage === stage && l.timestamp >= today).reduce((s, l) => s + l.quantity, 0);
  };

  const withdrawFunds = (workerId: string, amount: number, supervisorId: string) => {
    const worker = state.users.find(u => u.id === workerId);
    if (!worker) return { success: false, message: "WORKER NOT FOUND." };

    const stats = getWorkerStats(workerId);
    if (amount > stats.balance) return { success: false, message: "INSUFFICIENT BALANCE." };

    const withdrawal = {
      id: `wd-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      workerId,
      supervisorId,
      amount,
      timestamp: Date.now()
    };

    setState(prev => ({
      ...prev,
      withdrawals: [...prev.withdrawals, withdrawal]
    }));

    return { success: true, message: `WITHDRAWAL OF Rs. ${amount} SUCCESSFUL FOR ${worker.fullName}.` };
  };

  const toggleTheme = () => setState(prev => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));

  return (
    <AppContext.Provider value={{ 
      ...state, login, logout, addUser, finalizeMonth, submitProduction, 
      getWorkerStats, getAdminStats, getModelStats, getTodayModelStats, toggleTheme, initMaster,
      updateAdminCredentials, withdrawFunds,
      updateUser: (id, updates) => setState(p => ({...p, users: p.users.map(u => u.id === id ? {...u, ...updates} : u)})), 
      deleteUser: (id) => setState(p => ({...p, users: p.users.filter(u => u.id !== id)})), 
      addModel: (m) => setState(p => ({...p, models: [...p.models, {...m, id: `model-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`} ]})), 
      updateModel: (id, updates) => setState(p => ({...p, models: p.models.map(m => m.id === id ? {...m, ...updates} : m)})), 
      deleteModel: (id) => setState(p => ({...p, models: p.models.filter(m => m.id !== id)})) 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp error');
  return context;
};
