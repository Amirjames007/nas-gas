
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Scanner from '../components/Scanner';
import { Role, ProductionStage } from './types';
import { 
  ScanLine, 
  UserCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Clock,
  Layers,
  Flame,
  Settings2,
  Paintbrush,
  Box,
  Calculator,
  Target,
  Send,
  Binary,
  Scissors,
  Hammer,
  Wind,
  Zap,
  Banknote
} from 'lucide-react';

const SupervisorDashboard: React.FC<{ tab: string }> = ({ tab }) => {
  const { users, submitProduction, models, logs, units, getModelStats, getTodayModelStats, withdrawFunds, currentUser, getWorkerStats } = useApp();
  const [scannedWorkerId, setScannedWorkerId] = useState<string | null>(null);
  const [scannedUnitBarcode, setScannedUnitBarcode] = useState<string | null>(null);
  const [manualBarcode, setManualBarcode] = useState('');
  const [scannedWithdrawWorkerId, setScannedWithdrawWorkerId] = useState<string | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);
  const [selectedModelId, setSelectedModelId] = useState(models[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);

  const modelStats = getModelStats();
  const activeWorker = users.find(u => u.id === scannedWorkerId);
  const activeWorkerStats = scannedWorkerId ? getWorkerStats(scannedWorkerId) : null;
  const todayModelTotal = getTodayModelStats(selectedModelId, activeWorker?.role || Role.FITTER);
  const withdrawWorker = users.find(u => u.id === scannedWithdrawWorkerId);
  const withdrawWorkerStats = scannedWithdrawWorkerId ? getWorkerStats(scannedWithdrawWorkerId) : null;
  
  const filteredModels = models.filter(m => {
    if (!activeWorker) return false;
    switch (activeWorker.role) {
      case Role.WELDER: return m.weldingPrice > 0;
      case Role.FITTER: return m.fittingPrice > 0;
      case Role.PAINTER: return m.paintingPrice > 0;
      case Role.PIPE_CUTTER: return m.pipeCuttingPrice > 0;
      case Role.STOVE_MAKER: return m.stoveMakingPrice > 0;
      case Role.GEYSER_STOVE_MAKER: return m.geyserStoveMakingPrice > 0;
      case Role.MOLDER: return m.moldingPrice > 0;
      case Role.ELECTRICIAN: return m.electricianPrice > 0;
      default: return false;
    }
  });

  const todayCountForSelected = scannedWorkerId ? getTodayModelStats(selectedModelId, activeWorker!.role) : 0;

  const handleWorkerScan = (barcodeId: string) => {
    const worker = users.find(u => u.barcodeId === barcodeId && ![Role.ADMIN, Role.SUPERVISOR].includes(u.role));
    if (worker) {
      setScannedWorkerId(worker.id);
      setScanResult({ success: true, message: `Worker ${worker.fullName} identified.` });
      setTimeout(() => setScanResult(null), 2000);
    } else {
      // Not a worker, maybe it's a unit?
      setScannedUnitBarcode(barcodeId);
      setScanResult({ success: true, message: `Unit ${barcodeId} identified.` });
      setTimeout(() => setScanResult(null), 2000);
    }
  };

  const handleManualSubmit = () => {
    if (manualBarcode) {
      handleWorkerScan(manualBarcode);
      setManualBarcode('');
    }
  };

  const handleFinalSubmit = () => {
    if (!scannedWorkerId) return;
    
    let result;
    if (scannedUnitBarcode) {
      result = submitProduction(scannedUnitBarcode, scannedWorkerId, selectedModelId, 1);
    } else {
      result = submitProduction('', scannedWorkerId, selectedModelId, quantity);
    }
    
    setScanResult(result);
    if (result.success) {
      setScannedUnitBarcode(null);
      setQuantity(1);
      setTimeout(() => setScanResult(null), 3000);
    } else {
      setTimeout(() => setScanResult(null), 4000);
    }
  };

  const handleUnitScan = (unitBarcode: string) => {
    setScannedUnitBarcode(unitBarcode);
    setScanResult({ success: true, message: `Unit ${unitBarcode} identified.` });
    setTimeout(() => setScanResult(null), 2000);
  };

  const handleBulkSubmit = () => {
    if (!scannedWorkerId || quantity < 1) return;
    const result = submitProduction('', scannedWorkerId, selectedModelId, quantity);
    setScanResult(result);
    if (result.success) {
      setTimeout(() => {
        setScanResult(null);
        setQuantity(1);
      }, 3000);
    } else setTimeout(() => setScanResult(null), 4000);
  };

  const handleWithdrawScan = (barcodeId: string) => {
    const worker = users.find(u => u.barcodeId === barcodeId && ![Role.ADMIN, Role.SUPERVISOR].includes(u.role));
    if (worker) {
      setScannedWithdrawWorkerId(worker.id);
    } else {
      setScanResult({ success: false, message: "INVALID WORKER IDENTITY SCANNED." });
      setTimeout(() => setScanResult(null), 3000);
    }
  };

  const handleWithdrawConfirm = () => {
    if (!scannedWithdrawWorkerId || !currentUser || withdrawAmount <= 0) return;
    const result = withdrawFunds(scannedWithdrawWorkerId, withdrawAmount, currentUser.id);
    setScanResult(result);
    if (result.success) {
      setTimeout(() => {
        setScanResult(null);
        setScannedWithdrawWorkerId(null);
        setWithdrawAmount(0);
      }, 3000);
    } else setTimeout(() => setScanResult(null), 4000);
  };

  const renderWithdrawal = () => (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-slate-900 dark:bg-black rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl border-b-8 border-emerald-600">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/10 rounded-full -mr-32 -mt-32 blur-[80px]" />
        <div className="relative z-10">
          <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-4">Payout Terminal</h2>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">Supervisor Level Access | Fund Withdrawal</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-[4rem] shadow-2xl border border-slate-100 dark:border-slate-800 relative overflow-hidden">
          {!scannedWithdrawWorkerId ? (
            <div className="space-y-10 animate-in slide-in-from-bottom-5">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center text-emerald-600 mb-6 shadow-inner"><UserCheck size={32} /></div>
                <h4 className="text-2xl font-black uppercase italic text-slate-900 dark:text-white">Scan Worker For Payout</h4>
              </div>
              <Scanner key="withdraw-scanner" onScan={handleWithdrawScan} title="Scan Worker ID Card" />
            </div>
          ) : (
            <div className="space-y-12 animate-in zoom-in-95">
              <div className="bg-slate-950 text-white p-10 rounded-[3rem] shadow-2xl border-l-8 border-emerald-600 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div>
                  <p className="text-[10px] font-black uppercase text-emerald-500 tracking-widest mb-2">Verified Operator</p>
                  <h4 className="text-4xl font-black italic uppercase leading-none">{withdrawWorker?.fullName}</h4>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-4 italic">{withdrawWorker?.role.replace('_', ' ')} STATION</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/10 text-right">
                  <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">Current Balance</p>
                  <p className="text-5xl font-black italic tracking-tighter text-white">Rs. {withdrawWorkerStats?.balance.toLocaleString()}</p>
                </div>
              </div>

              <div className="max-w-md mx-auto space-y-8">
                <div className="p-8 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 relative overflow-hidden">
                  <div className="flex items-center space-x-3 mb-6">
                    <Banknote size={18} className="text-emerald-600" />
                    <h5 className="text-xs font-black uppercase italic tracking-tighter text-slate-900 dark:text-white">Withdrawal Amount</h5>
                  </div>
                  <div className="relative">
                    <input 
                      type="number" 
                      inputMode="numeric" 
                      min="1" 
                      max={withdrawWorkerStats?.balance || 0}
                      value={withdrawAmount} 
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => setWithdrawAmount(Math.min(withdrawWorkerStats?.balance || 0, Math.max(0, parseInt(e.target.value) || 0)))} 
                      className="w-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-3xl px-6 py-5 font-black text-4xl text-center outline-none focus:border-emerald-500 text-slate-900 dark:text-white transition-all shadow-sm" 
                    />
                    <p className="absolute -top-3 left-6 bg-slate-50 dark:bg-slate-800 px-2 text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Enter PKR Amount</p>
                  </div>
                  <div className="mt-6 flex gap-4">
                    {[100, 500, 1000, 5000].map(amt => (
                      <button 
                        key={amt}
                        onClick={() => setWithdrawAmount(Math.min(withdrawWorkerStats?.balance || 0, amt))}
                        className="flex-1 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black text-slate-500 hover:border-emerald-500 hover:text-emerald-600 transition-all"
                      >
                        +{amt}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={handleWithdrawConfirm} 
                  disabled={withdrawAmount <= 0}
                  className={`w-full p-8 rounded-[2.5rem] font-black uppercase text-lg italic shadow-2xl flex items-center justify-center space-x-4 transition-all active:scale-95 group ${withdrawAmount <= 0 ? 'bg-slate-300 cursor-not-allowed opacity-50' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}
                >
                  <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  <span>Confirm Payout</span>
                </button>
                
                <button onClick={() => setScannedWithdrawWorkerId(null)} className="w-full py-2 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-rose-600 transition-colors">Cancel Session</button>
              </div>
            </div>
          )}

          {scanResult && (
            <div className={`absolute inset-0 z-50 flex items-center justify-center p-6 sm:p-12 backdrop-blur-xl animate-in zoom-in duration-300 ${scanResult.success ? 'bg-emerald-950/90' : 'bg-rose-950/90'}`}>
              <div className="bg-white dark:bg-slate-900 p-12 rounded-[4rem] text-center max-w-sm shadow-2xl border-b-8 border-slate-100 dark:border-slate-800">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-10 shadow-2xl ${scanResult.success ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                  {scanResult.success ? <CheckCircle2 size={48} /> : <AlertTriangle size={48} />}
                </div>
                <h4 className="text-3xl font-black uppercase italic tracking-tighter mb-4 text-slate-900 dark:text-white">{scanResult.success ? 'Success' : 'Error'}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed px-4">{scanResult.message}</p>
                <div className="mt-8 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"><div className={`h-full animate-shrink-width ${scanResult.success ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ animationDuration: '3s' }} /></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderOperations = () => (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-slate-900 dark:bg-black rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl border-b-8 border-orange-600">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/10 rounded-full -mr-32 -mt-32 blur-[80px]" />
        <div className="relative z-10 flex justify-between items-start">
          <div>
            <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-4">Operations Control</h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">Supervisor Level Access | Task Submission</p>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10 text-right">
            <p className="text-[8px] font-black text-orange-400 uppercase tracking-widest mb-1">Sync Status</p>
            <p className="text-[10px] font-black text-white uppercase italic">
              Last Updated: {new Date(useApp().lastSync).toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-12">
          <div className="text-center">
            <h3 className="text-4xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Work Submission</h3>
            <p className="text-slate-400 mt-2 font-black uppercase text-[10px] tracking-[0.4em]">Scan worker then record units</p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-[4rem] shadow-2xl border border-slate-100 dark:border-slate-800 relative overflow-hidden">
            <div className="space-y-10 animate-in slide-in-from-bottom-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Worker Card */}
                <div className={`p-8 rounded-[2.5rem] border-2 transition-all ${scannedWorkerId ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500' : 'bg-slate-50 dark:bg-slate-800 border-transparent'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${scannedWorkerId ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
                      <UserCheck size={24} />
                    </div>
                    {scannedWorkerId && <CheckCircle2 size={20} className="text-emerald-500" />}
                  </div>
                  <h4 className="text-lg font-black uppercase italic text-slate-900 dark:text-white">
                    {scannedWorkerId ? users.find(u => u.id === scannedWorkerId)?.fullName : 'Scan Worker'}
                  </h4>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">
                    {scannedWorkerId ? users.find(u => u.id === scannedWorkerId)?.role.replace('_', ' ') : 'Required Step 1'}
                  </p>
                  {scannedWorkerId && (
                    <div className="mt-4 pt-4 border-t border-emerald-100 dark:border-emerald-900/30">
                      <div className="flex justify-between text-[9px] font-black uppercase text-emerald-600">
                        <span>Today's Units:</span>
                        <span>{activeWorkerStats?.dailyUnits}</span>
                      </div>
                      <button onClick={() => setScannedWorkerId(null)} className="mt-4 text-[8px] font-black uppercase text-rose-500 hover:underline">Change Worker</button>
                    </div>
                  )}
                </div>

                {/* Unit/Batch Card */}
                <div className={`p-8 rounded-[2.5rem] border-2 transition-all ${scannedUnitBarcode || quantity > 1 ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-500' : 'bg-slate-50 dark:bg-slate-800 border-transparent'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${scannedUnitBarcode || quantity > 1 ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
                      <ScanLine size={24} />
                    </div>
                    {(scannedUnitBarcode || quantity > 1) && <CheckCircle2 size={20} className="text-blue-500" />}
                  </div>
                  <h4 className="text-lg font-black uppercase italic text-slate-900 dark:text-white">
                    {scannedUnitBarcode ? scannedUnitBarcode : (quantity > 1 ? `${quantity} Units (Batch)` : 'Scan Unit/Batch')}
                  </h4>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">
                    {scannedUnitBarcode ? 'Unit Identified' : (quantity > 1 ? 'Batch Ready' : 'Required Step 2')}
                  </p>
                  {(scannedUnitBarcode || quantity > 1) && (
                    <button onClick={() => { setScannedUnitBarcode(null); setQuantity(1); }} className="mt-4 text-[8px] font-black uppercase text-rose-500 hover:underline">Clear Entry</button>
                  )}
                </div>
              </div>

              {/* Model Selector */}
              <div className="space-y-6">
                <div className="flex items-center justify-between ml-4">
                  <div className="flex items-center space-x-2">
                    <Layers size={14} className="text-orange-600" />
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Select Model Variant</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {filteredModels.map(m => (
                    <button 
                      key={m.id} 
                      onClick={() => setSelectedModelId(m.id)} 
                      className={`p-3 rounded-xl text-left border-2 transition-all ${selectedModelId === m.id ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/20 text-orange-600' : 'border-slate-50 dark:border-slate-800 text-slate-400 hover:border-orange-200'}`}
                    >
                      <p className="text-[9px] font-black uppercase italic tracking-tighter truncate">{m.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Manual Entry & Scanner */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-8">
                <div className="flex gap-4">
                  <input 
                    type="text"
                    placeholder="Enter Barcode Manually..."
                    value={manualBarcode}
                    onChange={(e) => setManualBarcode(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-2xl px-6 py-4 font-black text-sm outline-none focus:border-orange-500"
                  />
                  <button 
                    onClick={handleManualSubmit}
                    className="px-6 bg-slate-900 text-white rounded-2xl font-black uppercase italic text-xs"
                  >
                    Enter
                  </button>
                </div>
                
                <Scanner key="ops-scanner" onScan={handleWorkerScan} title="Scan Any Barcode (Worker or Unit)" />
              </div>

              {/* Batch Entry */}
              {scannedWorkerId && !scannedUnitBarcode && (
                <div className="p-8 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <Calculator size={18} className="text-orange-600" />
                      <h5 className="text-xs font-black uppercase italic tracking-tighter text-slate-900 dark:text-white">Batch Entry</h5>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Model Progress Today</p>
                      <p className="text-lg font-black text-orange-600 italic">{todayModelTotal} Units</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <input 
                      type="number" 
                      value={quantity} 
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                      className="flex-1 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-6 py-4 font-black text-2xl outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              )}

              {/* Final Submission Button */}
              <button 
                onClick={handleFinalSubmit}
                disabled={!scannedWorkerId || (!scannedUnitBarcode && quantity < 1)}
                className={`w-full p-8 rounded-[2.5rem] font-black uppercase text-lg italic shadow-2xl flex items-center justify-center space-x-4 transition-all active:scale-95 group ${(!scannedWorkerId || (!scannedUnitBarcode && quantity < 1)) ? 'bg-slate-300 cursor-not-allowed opacity-50' : 'bg-orange-600 hover:bg-orange-700 text-white'}`}
              >
                <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                <span>Submit Work Record</span>
              </button>
            </div>

            {scanResult && (
              <div className={`absolute inset-0 z-50 flex items-center justify-center p-6 sm:p-12 backdrop-blur-xl animate-in zoom-in duration-300 ${scanResult.success ? 'bg-emerald-950/90' : 'bg-rose-950/90'}`}>
                <div className="bg-white dark:bg-slate-900 p-12 rounded-[4rem] text-center max-w-sm shadow-2xl border-b-8 border-slate-100 dark:border-slate-800">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-10 shadow-2xl ${scanResult.success ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                    {scanResult.success ? <CheckCircle2 size={48} /> : <AlertTriangle size={48} />}
                  </div>
                  <h4 className="text-3xl font-black uppercase italic tracking-tighter mb-4 text-slate-900 dark:text-white">{scanResult.success ? 'Confirmed' : 'Error'}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed px-4">{scanResult.message}</p>
                  <div className="mt-8 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"><div className={`h-full animate-shrink-width ${scanResult.success ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ animationDuration: '3s' }} /></div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
            <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-8 flex items-center space-x-3">
                <Box className="text-orange-600" />
                <span>Production Inventory Matrix</span>
              </h3>
              <div className="space-y-16">
                {['GEYSER', 'WASHING_MACHINE', 'DRYER', 'AIR_COOLER', 'TOASTER'].map(type => {
                  const typeModels = modelStats.filter(m => m.type === type);
                  if (typeModels.length === 0) return null;
                  
                  return (
                    <div key={type} className="space-y-8">
                      <div className="flex items-center space-x-4">
                        <div className="h-[1px] flex-1 bg-slate-100 dark:bg-slate-800" />
                        <h4 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 italic">{type.replace('_', ' ')} LINE</h4>
                        <div className="h-[1px] flex-1 bg-slate-100 dark:bg-slate-800" />
                      </div>
                      
                      <div className="space-y-12">
                        {typeModels.map(m => (
                          <div key={m.id} className="space-y-6">
                            <div className="flex justify-between items-center px-4">
                              <span className="font-black italic uppercase text-lg text-orange-600 tracking-tighter">{m.name}</span>
                              <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-full">Total Ops: {m.welded + m.fitted + m.painted + m.pipeCut + m.stoveMade + m.geyserStoveMade + m.molded + m.electrical}</span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-4">
                              {[
                                { label: 'Welded', count: m.welded, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/20', show: type === 'GEYSER' },
                                { label: 'Fitted', count: m.fitted, icon: Settings2, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/20', show: true },
                                { label: 'Painted', count: m.painted, icon: Paintbrush, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/20', show: type === 'GEYSER' },
                                { label: 'Pipe Cut', count: m.pipeCut, icon: Scissors, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-950/20', show: type === 'GEYSER' },
                                { label: 'Stove', count: m.stoveMade, icon: Hammer, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/20', show: type === 'GEYSER' },
                                { label: 'G.Stove', count: m.geyserStoveMade, icon: Wind, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-950/20', show: type === 'GEYSER' },
                                { label: 'Molded', count: m.molded, icon: Box, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-950/20', show: type !== 'GEYSER' },
                                { label: 'Electrical', count: m.electrical, icon: Zap, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/20', show: type !== 'GEYSER' }
                              ].filter(item => item.show).map((item, i) => (
                                <div key={i} className={`p-4 rounded-3xl text-center border border-slate-100 dark:border-slate-800 ${item.bg}`}>
                                  <item.icon size={14} className={`mx-auto mb-2 ${item.color}`} />
                                  <p className={`text-xl font-black italic leading-none ${item.color}`}>{item.count}</p>
                                  <p className="text-[7px] font-black uppercase text-slate-400 mt-1">{item.label}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
           </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {tab === 'dashboard' && renderOperations()}
      {tab === 'withdraw' && renderWithdrawal()}
      {tab === 'history' && (
        <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">Activity Trail</h2>
              <p className="text-slate-400 mt-2 font-black uppercase text-[10px] tracking-[0.4em]">Global production & payout audit log</p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="space-y-6">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center space-x-3">
                <Layers className="text-orange-600" />
                <span>Production Logs</span>
              </h3>
              <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.25em] border-b border-slate-100 dark:border-slate-800">
                        <th className="px-10 py-8 flex items-center gap-2"><UserCheck size={14} /> Operator</th>
                        <th className="px-10 py-8">Work Stage</th>
                        <th className="px-10 py-8">Model</th>
                        <th className="px-10 py-8 flex items-center gap-2"><Binary size={14} /> Qty (Tadad)</th>
                        <th className="px-10 py-8 text-right flex items-center justify-end gap-2"><Clock size={14} /> Recorded</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {logs.slice(0, 50).map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="px-10 py-10 font-black uppercase italic text-xs text-slate-900 dark:text-white">{users.find(u => u.id === log.workerId)?.fullName}</td>
                          <td className="px-10 py-10">
                            <span className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest rounded-full border ${
                              log.stage === ProductionStage.WELDING_COMPLETED ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                              log.stage === ProductionStage.FITTING_COMPLETED ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                              log.stage === ProductionStage.PAINTING_COMPLETED ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                              log.stage === ProductionStage.PIPE_CUTTING_COMPLETED ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' :
                              log.stage === ProductionStage.STOVE_MAKING_COMPLETED ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                              'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            }`}>{log.stage.replace(/_/g, ' ')}</span>
                          </td>
                          <td className="px-10 py-10 font-black uppercase italic text-xs text-slate-500">{models.find(m => m.id === log.modelId)?.name}</td>
                          <td className="px-10 py-10 font-black text-slate-900 dark:text-white italic text-base">{log.quantity} UNITS</td>
                          <td className="px-10 py-10 font-black text-right text-[10px] uppercase text-slate-400 tracking-widest">
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center space-x-3">
                <Banknote className="text-emerald-600" />
                <span>Withdrawal History</span>
              </h3>
              <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.25em] border-b border-slate-100 dark:border-slate-800">
                        <th className="px-10 py-8 flex items-center gap-2"><UserCheck size={14} /> Worker</th>
                        <th className="px-10 py-8">Supervisor</th>
                        <th className="px-10 py-8">Amount</th>
                        <th className="px-10 py-8 text-right flex items-center justify-end gap-2"><Clock size={14} /> Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {useApp().withdrawals.slice(0, 50).map((wd) => (
                        <tr key={wd.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="px-10 py-10 font-black uppercase italic text-xs text-slate-900 dark:text-white">{users.find(u => u.id === wd.workerId)?.fullName}</td>
                          <td className="px-10 py-10 font-black uppercase italic text-xs text-slate-500">{users.find(u => u.id === wd.supervisorId)?.fullName}</td>
                          <td className="px-10 py-10 font-black text-rose-600 italic text-lg">Rs. {wd.amount.toLocaleString()}</td>
                          <td className="px-10 py-10 font-black text-right text-[10px] uppercase text-slate-400 tracking-widest">
                            {new Date(wd.timestamp).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                      {useApp().withdrawals.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-10 py-20 text-center text-slate-400 font-black uppercase text-xs italic opacity-50 tracking-widest">No withdrawal records found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupervisorDashboard;
