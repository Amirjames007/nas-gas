
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Scanner from '../components/Scanner';
import { Role } from './types';
import { 
  ScanLine, 
  History, 
  CheckCircle2, 
  Wallet, 
  Box,
  AlertTriangle,
  Activity,
  Zap,
  ArrowRight,
  Trophy,
  Cpu,
  Layers,
  Lock,
  Clock,
  Binary,
  Banknote
} from 'lucide-react';

const WorkerDashboard: React.FC<{ tab: string }> = ({ tab }) => {
  const { currentUser, submitProduction, getWorkerStats, models } = useApp();
  if (!currentUser) return null;

  const stats = getWorkerStats(currentUser.id);
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);
  const [selectedModelId, setSelectedModelId] = useState(models[0]?.id || '');
  
  const now = new Date();
  const currentHour = now.getHours();
  const isWindowOpen = currentHour >= 9 || currentHour < 1; // Open 9AM to 1AM

  const handleScan = (unitBarcode: string) => {
    const result = submitProduction(unitBarcode, currentUser.id, selectedModelId, 1);
    setScanResult(result);
    setTimeout(() => setScanResult(null), 4000);
  };

  const isProductionRole = [
    Role.WELDER, Role.FITTER, Role.PAINTER, 
    Role.PIPE_CUTTER, Role.STOVE_MAKER, Role.GEYSER_STOVE_MAKER,
    Role.MOLDER, Role.ELECTRICIAN
  ].includes(currentUser.role);

  const filteredModels = models.filter(m => {
    switch (currentUser.role) {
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

  const renderDashboard = () => {
    return (
      <div className="space-y-8 animate-in fade-in duration-700">
        <div className="bg-slate-900 dark:bg-black rounded-[3rem] p-10 lg:p-14 text-white relative overflow-hidden shadow-2xl border-b-8 border-orange-600">
          <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/10 rounded-full -mr-48 -mt-48 blur-[100px]" />
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12">
              <div className="flex items-center space-x-8">
                <div className="w-24 h-24 bg-orange-600 rounded-[2rem] flex items-center justify-center rotate-6 border-4 border-white/10 shrink-0 shadow-lg"><Cpu size={48} className="text-white animate-pulse" /></div>
                <div>
                  <h2 className="text-5xl font-black italic tracking-tighter uppercase leading-none">{currentUser.fullName.split(' ')[0]} <span className="text-orange-600">.</span></h2>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] mt-3 italic">{currentUser.role.replace(/_/g, ' ')} STATION</p>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-12">
                <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/10">
                  <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-2 flex items-center"><Wallet size={12} className="mr-2" />Today Pay</p>
                  <p className="text-4xl font-black italic tracking-tighter text-white">Rs. {stats.dailyEarnings.toLocaleString()}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/10">
                  <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2 flex items-center"><Wallet size={12} className="mr-2" />Balance</p>
                  <p className="text-4xl font-black italic tracking-tighter text-white">Rs. {stats.balance.toLocaleString()}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/10 col-span-2 lg:col-span-1">
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2 flex items-center"><Box size={12} className="mr-2" />Total Tadad</p>
                  <p className="text-4xl font-black italic tracking-tighter text-white">{stats.dailyUnits}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 p-10">
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-10 flex items-center space-x-3"><History className="text-orange-600" /><span>Verified Logs</span></h3>
            <div className="space-y-4">
              {stats.logs.length > 0 ? stats.logs.slice(0, 10).map((log: any) => (
                <div key={log.id} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800/40 rounded-[2rem] border border-transparent">
                  <div className="flex items-center space-x-5">
                    <div className="w-14 h-14 bg-white dark:bg-slate-950 rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm border dark:border-slate-800"><CheckCircle2 size={28} /></div>
                    <div>
                      <p className="font-black text-slate-900 dark:text-white uppercase italic text-base">
                        {models.find(m => m.id === log.modelId)?.name} 
                        <span className="text-orange-600 ml-2">({log.quantity} Units)</span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase opacity-60">{new Date(log.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <div className="text-right"><p className="font-black text-emerald-600 italic text-lg">Rs. {log.wageEarned.toLocaleString()}</p></div>
                </div>
              )) : (
                <div className="py-16 text-center text-slate-400 font-black uppercase text-xs italic opacity-50 tracking-widest">Awaiting intake...</div>
              )}
            </div>
          </div>
          <div className="bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <Trophy size={40} className="text-indigo-200 mb-6" />
            <h4 className="font-black uppercase italic tracking-tighter text-2xl mb-2">Cycle Totals</h4>
            <div className="space-y-6 mt-12">
              <div className="flex justify-between items-end border-b border-white/10 pb-4"><p className="text-[10px] font-black uppercase opacity-60">Volume</p><p className="text-2xl font-black italic">{stats.monthlyUnits} Units</p></div>
              <div className="flex justify-between items-end border-b border-white/10 pb-4"><p className="text-[10px] font-black uppercase opacity-60">Earnings</p><p className="text-xl font-black italic">PKR {stats.monthlyEarnings.toLocaleString()}</p></div>
              <div className="flex justify-between items-end"><p className="text-[10px] font-black uppercase opacity-60">Withdrawn</p><p className="text-xl font-black italic text-rose-300">- PKR {stats.totalWithdrawn.toLocaleString()}</p></div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderScan = () => {
    if (!isWindowOpen) {
      return (
        <div className="max-w-2xl mx-auto py-24 text-center space-y-8 animate-in fade-in duration-500">
          <div className="w-32 h-32 bg-rose-100 dark:bg-rose-950/30 rounded-[3rem] flex items-center justify-center mx-auto text-rose-600 shadow-xl border-4 border-white dark:border-slate-800"><Lock size={64} /></div>
          <h2 className="text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Ops Lock</h2>
          <p className="font-black text-slate-400 uppercase tracking-widest text-xs italic">System active daily: 09:00 AM - 01:00 AM</p>
        </div>
      );
    }

    return (
      <div className="max-w-4xl mx-auto space-y-12 animate-in zoom-in duration-500 relative">
        <div className="text-center">
          <h2 className="text-6xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Intake Portal</h2>
          <p className="text-slate-400 mt-4 font-black uppercase text-xs tracking-[0.5em]">DIRECT BARCODE SCANNING UNIT</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {isProductionRole && (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
               <div className="flex items-center space-x-4 mb-8"><Layers className="text-orange-600" /><h4 className="font-black text-slate-900 dark:text-white uppercase italic tracking-tighter text-xl">Model Select</h4></div>
               <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                 {filteredModels.map(m => (
                   <button key={m.id} onClick={() => setSelectedModelId(m.id)} className={`w-full p-6 rounded-[2rem] text-left transition-all border-4 flex justify-between items-center group ${selectedModelId === m.id ? 'border-orange-600 bg-orange-50/50 dark:bg-orange-950/20 shadow-xl' : 'border-slate-50 dark:border-slate-800 hover:border-orange-200'}`}>
                     <div><span className={`font-black uppercase italic tracking-tighter text-2xl ${selectedModelId === m.id ? 'text-orange-600' : 'text-slate-900 dark:text-white'}`}>{m.name}</span><p className="text-[8px] font-black uppercase text-slate-400 mt-1 tracking-[0.2em] group-hover:text-orange-500 italic">{m.type.replace('_', ' ')} Specs</p></div>
                     {selectedModelId === m.id && <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center text-white shadow-xl"><ArrowRight size={20} /></div>}
                   </button>
                 ))}
               </div>
            </div>
          )}
          <div className={`relative ${!isProductionRole ? 'lg:col-span-2 max-w-lg mx-auto w-full' : ''}`}>
             <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden border-2 border-slate-100 dark:border-slate-800">
                <Scanner onScan={handleScan} title="Scan Unit Barcode" />
             </div>
             {scanResult && (
                <div className={`absolute inset-0 z-50 flex items-center justify-center p-10 backdrop-blur-xl animate-in fade-in zoom-in duration-300 rounded-[3rem] ${scanResult.success ? 'bg-emerald-950/90' : 'bg-rose-950/90'}`}>
                  <div className="bg-white dark:bg-slate-900 p-12 rounded-[3.5rem] shadow-2xl text-center max-w-xs border-b-8 border-slate-100 dark:border-slate-800">
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-10 ${scanResult.success ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                      {scanResult.success ? <CheckCircle2 size={48} /> : <AlertTriangle size={48} />}
                    </div>
                    <h4 className="text-3xl font-black uppercase italic tracking-tighter mb-4 text-slate-900 dark:text-white">{scanResult.success ? 'Success' : 'Failure'}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{scanResult.message}</p>
                    <div className="mt-8 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"><div className={`h-full animate-shrink-width ${scanResult.success ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ animationDuration: '4s' }} /></div>
                  </div>
                </div>
             )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      {tab === 'dashboard' && renderDashboard()}
      {tab === 'scan' && renderScan()}
      {tab === 'history' && (
        <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in duration-500">
          <div className="flex justify-between items-end"><h2 className="text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">Shift Logs</h2></div>
          
          <div className="space-y-6">
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center space-x-3"><Activity className="text-orange-600" /><span>Production History</span></h3>
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.25em] border-b border-slate-100 dark:border-slate-800">
                      <th className="px-10 py-8">Model Variant</th>
                      <th className="px-10 py-8">Batch Qty</th>
                      <th className="px-10 py-8">Timestamp</th>
                      <th className="px-10 py-8 text-right">Batch Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {stats.logs.map((log: any) => (
                      <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="px-10 py-10 font-black uppercase italic text-xs text-slate-900 dark:text-white">{models.find(m => m.id === log.modelId)?.name}</td>
                        <td className="px-10 py-10 font-black italic text-base">{log.quantity} UNITS</td>
                        <td className="px-10 py-10 text-slate-400 text-[10px] font-bold uppercase tracking-widest">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="px-10 py-10 font-black text-right italic text-slate-900 dark:text-white text-xl">PKR {log.wageEarned.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {stats.withdrawals.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center space-x-3"><Banknote className="text-emerald-600" /><span>Payout History</span></h3>
              <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.25em] border-b border-slate-100 dark:border-slate-800">
                        <th className="px-10 py-8">Transaction ID</th>
                        <th className="px-10 py-8">Timestamp</th>
                        <th className="px-10 py-8 text-right">Amount Withdrawn</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {stats.withdrawals.map((wd: any) => (
                        <tr key={wd.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="px-10 py-10 font-black uppercase italic text-xs text-slate-500">{wd.id}</td>
                          <td className="px-10 py-10 text-slate-400 text-[10px] font-bold uppercase tracking-widest">{new Date(wd.timestamp).toLocaleString()}</td>
                          <td className="px-10 py-10 font-black text-right italic text-rose-600 text-xl">- PKR {wd.amount.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WorkerDashboard;
