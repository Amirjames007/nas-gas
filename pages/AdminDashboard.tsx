
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Role, ProductionStage, User } from './types';
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  Wallet,
  Users as UsersIcon,
  Tag,
  Search,
  Lock,
  Archive,
  Fingerprint,
  Printer,
  ChevronDown,
  Activity,
  BarChart3,
  CheckCircle2,
  Box,
  Flame,
  Settings2,
  Paintbrush,
  ShieldCheck,
  Key,
  Scissors,
  Hammer,
  Wind,
  Zap
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer, Cell
} from 'recharts';
import QRCode from 'react-qr-code';

export default function AdminDashboard({ tab }: { tab: string }) {
  const { 
    users, models, logs, units, archives, masterPin, addUser, deleteUser, addModel, deleteModel, finalizeMonth, getAdminStats, updateAdminCredentials, currentUser 
  } = useApp();
  const stats = getAdminStats();

  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddModel, setShowAddModel] = useState(false);
  const [newModelType, setNewModelType] = useState<string>('GEYSER');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFinalizeConfirm, setShowFinalizeConfirm] = useState(false);
  
  const [pinAction, setPinAction] = useState<{ type: 'worker' | 'model', id?: string } | null>(null);
  const [pinInput, setPinInput] = useState('');

  // Admin Profile Edit State
  const [editUsername, setEditUsername] = useState(currentUser?.username || '');
  const [editPassword, setEditPassword] = useState('');
  const [editPin, setEditPin] = useState(masterPin);
  const [saveMessage, setSaveMessage] = useState('');

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const handleUpdateSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminCredentials(editUsername, editPassword || undefined, editPin);
    setSaveMessage('Security protocols updated successfully.');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const availableYears = Array.from({ length: now.getFullYear() - 2024 + 1 }, (_, i) => 2024 + i);
  const availableMonths = selectedYear === now.getFullYear() 
    ? months.map((m, i) => ({ name: m, index: i })).filter(m => m.index <= now.getMonth())
    : months.map((m, i) => ({ name: m, index: i }));

  const handleFinalize = () => {
    finalizeMonth(selectedMonth, selectedYear);
    setShowFinalizeConfirm(false);
  };

  const handlePinConfirm = () => {
    if (pinInput === masterPin) {
      if (pinAction?.type === 'worker' && pinAction.id) deleteUser(pinAction.id);
      if (pinAction?.type === 'model' && pinAction.id) deleteModel(pinAction.id);
      setPinAction(null);
      setPinInput('');
    } else {
      alert("INVALID PIN");
    }
  };

  const getChartData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const count = logs.filter(l => new Date(l.timestamp).toDateString() === d.toDateString()).reduce((s,l) => s + l.quantity, 0);
      data.push({ name: d.toLocaleDateString('en-US', { weekday: 'short' }), count });
    }
    return data;
  };

  const chartData = getChartData();

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Today's Yield", value: stats.todayProduction, icon: Activity, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/20' },
          { label: "Active Models", value: models.length, icon: Tag, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/20' },
          { label: "Production Team", value: stats.activeWorkers, icon: UsersIcon, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/20' },
          { label: "Payroll Liability", value: `PKR ${stats.totalPayable.toLocaleString()}`, icon: Wallet, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-950/20' },
        ].map((m, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between group hover:scale-[1.02] transition-all">
            <div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">{m.label}</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white leading-none italic">{m.value}</p>
            </div>
            <div className={`w-14 h-14 rounded-2xl ${m.bg} ${m.color} flex items-center justify-center shadow-inner group-hover:rotate-6 transition-transform`}>
              <m.icon size={28} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center space-x-3">
              <BarChart3 className="text-orange-600" />
              <span>Yield Efficiency</span>
            </h3>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl">7 Day Cycle</span>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }} />
                <ChartTooltip 
                  cursor={{ fill: 'rgba(249, 115, 22, 0.05)' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', fontWeight: 800, fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#f97316' : '#cbd5e1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
          <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-8 flex items-center space-x-3">
            <TrendingUp className="text-orange-600" />
            <span>Station Load</span>
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
            {[
              { label: 'Weld Complete', count: stats.stageSummary.welded, color: 'bg-orange-500' },
              { label: 'Fit Complete', count: stats.stageSummary.fitted, color: 'bg-blue-500' },
              { label: 'Paint Complete', count: stats.stageSummary.painted, color: 'bg-emerald-500' },
              { label: 'Pipe Cut', count: stats.stageSummary.pipeCut, color: 'bg-indigo-500' },
              { label: 'Stove Made', count: stats.stageSummary.stoveMade, color: 'bg-amber-500' },
              { label: 'Geyser Stove', count: stats.stageSummary.geyserStoveMade, color: 'bg-rose-500' },
              { label: 'Molded', count: stats.stageSummary.molded, color: 'bg-cyan-500' },
              { label: 'Electrical', count: stats.stageSummary.electrical, color: 'bg-purple-500' },
            ].map((s, i) => (
              <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{s.label}</span>
                  <span className="text-xl font-black italic text-slate-900 dark:text-white">{s.count}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full ${s.color} transition-all duration-1000`} style={{ width: `${Math.min((s.count / (logs.length || 1)) * 100, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-10 flex items-center space-x-3">
          <Box className="text-orange-600" />
          <span>Product Performance</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {['GEYSER', 'WASHING_MACHINE', 'DRYER', 'AIR_COOLER', 'TOASTER'].map((type) => {
            const typeLogs = logs.filter(l => models.find(m => m.id === l.modelId)?.type === type);
            const totalUnits = typeLogs.reduce((s, l) => s + l.quantity, 0);
            const totalEarnings = typeLogs.reduce((s, l) => s + l.wageEarned, 0);
            
            return (
              <div key={type} className="p-8 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 hover:border-orange-200 transition-all group">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-orange-600 shadow-sm group-hover:rotate-12 transition-transform">
                    <Zap size={20} />
                  </div>
                  <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Live Feed</span>
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-1">{type.replace('_', ' ')}</h4>
                <div className="space-y-1">
                  <p className="text-2xl font-black text-orange-600 italic leading-none">{totalUnits}</p>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total Units</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-black text-slate-900 dark:text-white italic">Rs. {totalEarnings.toLocaleString()}</p>
                  <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Labor Payout</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div className="max-w-3xl mx-auto space-y-12 animate-in fade-in duration-500">
      <div>
        <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Security Portal</h2>
        <p className="text-slate-400 mt-3 font-bold uppercase text-[10px] tracking-[0.4em]">Administrative Authority & Access Recovery Settings</p>
      </div>

      <div className="grid grid-cols-1 gap-10">
        <form onSubmit={handleUpdateSecurity} className="bg-white dark:bg-slate-900 p-12 rounded-[3.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-4 mb-10 text-orange-600">
            <ShieldCheck size={32} />
            <h3 className="text-2xl font-black uppercase italic tracking-tighter text-slate-900 dark:text-white">Credential Management</h3>
          </div>
          
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Admin Username</label>
                <input 
                  value={editUsername} 
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold border-2 border-transparent focus:border-orange-500 outline-none transition-all text-slate-900 dark:text-slate-50"
                  placeholder="USERNAME"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Admin Password</label>
                <input 
                  type="password"
                  value={editPassword} 
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold border-2 border-transparent focus:border-orange-500 outline-none transition-all text-slate-900 dark:text-slate-50"
                  placeholder="NEW PASSWORD (OPTIONAL)"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4 flex items-center"><Key size={12} className="mr-2" /> Master Recovery PIN</label>
              <input 
                type="password"
                value={editPin} 
                onChange={(e) => setEditPin(e.target.value)}
                className="w-full px-8 py-5 bg-orange-50 dark:bg-orange-950/20 rounded-2xl font-black text-2xl border-2 border-orange-200 dark:border-orange-900/50 outline-none tracking-[0.2em] focus:border-orange-500 text-slate-900 dark:text-slate-50"
                placeholder="PIN"
              />
            </div>

            {saveMessage && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center animate-in fade-in zoom-in">
                {saveMessage}
              </div>
            )}

            <button type="submit" className="w-full bg-slate-950 dark:bg-white dark:text-black text-white py-6 rounded-2xl font-black uppercase italic tracking-widest text-xs transition-all hover:scale-[1.01] active:scale-95 shadow-xl">
              Save Security Policy
            </button>
          </div>
        </form>

        <div className="bg-slate-100 dark:bg-slate-800 p-12 rounded-[3.5rem] border border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-4 mb-6 text-slate-600">
            <Lock size={32} />
            <h3 className="text-2xl font-black uppercase italic tracking-tighter">System Policy</h3>
          </div>
          <p className="text-xs font-bold text-slate-500 mb-8 leading-relaxed">
            Data permanence is strictly enforced. Production models and crew members are assigned permanent IDs. Individual deletions require authority PIN confirmation. Hard system wipes are disabled to ensure operational continuity.
          </p>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Crew Ops</h2>
          <p className="text-slate-400 mt-2 font-bold uppercase text-[10px] tracking-[0.3em]">Manage Production & Supervisory Staff</p>
        </div>
        <button onClick={() => setShowAddUser(true)} className="bg-orange-600 text-white px-8 py-4 rounded-2xl flex items-center space-x-3 shadow-xl font-black text-xs italic uppercase tracking-widest transition-all hover:bg-orange-700 active:scale-95"><Plus size={20} /><span>New Staff</span></button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {users.filter(u => u.role !== Role.ADMIN).map(user => {
          const totalUnits = logs.filter(l => l.workerId === user.id).reduce((s,l) => s + l.quantity, 0);
          const totalEarnings = logs.filter(l => l.workerId === user.id).reduce((s, l) => s + l.wageEarned, 0);

          return (
            <div key={user.id} className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center group relative overflow-hidden transition-all hover:shadow-2xl hover:-translate-y-1">
              <div className="w-24 h-24 bg-slate-950 dark:bg-black rounded-[2rem] flex items-center justify-center font-black text-4xl text-orange-500 mb-8 italic border-4 border-slate-800 shadow-xl group-hover:scale-110 transition-transform">{user.fullName.charAt(0)}</div>
              <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic leading-none text-center">{user.fullName}</h4>
              <p className="text-[11px] text-orange-600 uppercase tracking-[0.2em] font-black mt-3 mb-8">{user.role}</p>
              
              {user.role !== Role.SUPERVISOR && (
                <div className="w-full grid grid-cols-2 gap-4 mb-10">
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl text-center border border-slate-100 dark:border-slate-800 group-hover:bg-orange-50/50 transition-colors">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Yield</p>
                    <p className="text-2xl font-black text-slate-900 dark:text-white italic">{totalUnits}</p>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Units</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl text-center border border-slate-100 dark:border-slate-800 group-hover:bg-emerald-50/50 transition-colors">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Pay</p>
                    <p className="text-2xl font-black text-emerald-600 italic">Rs. {totalEarnings.toLocaleString()}</p>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">PKR</p>
                  </div>
                </div>
              )}

              <div className="bg-white p-6 rounded-[2rem] shadow-inner border-4 border-slate-50 mb-8">
                <QRCode value={user.barcodeId} size={100} />
              </div>
              <p className="text-[10px] font-mono font-black text-slate-400 bg-slate-50 dark:bg-slate-800 px-6 py-3 rounded-2xl tracking-[0.2em] uppercase">{user.barcodeId}</p>
              
              <button onClick={() => setPinAction({ type: 'worker', id: user.id })} className="mt-10 p-4 text-slate-200 hover:text-rose-600 transition-colors active:scale-90"><Trash2 size={20} /></button>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderPayroll = () => {
    const archive = archives.find(a => a.month === selectedMonth && a.year === selectedYear);
    const isCurrentCycle = selectedMonth === now.getMonth() && selectedYear === now.getFullYear();
    const filteredLogs = logs.filter(l => {
      const d = new Date(l.timestamp);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });
    const dataToRender = users.filter(u => ![Role.ADMIN, Role.SUPERVISOR].includes(u.role)).map(worker => {
      const wLogs = filteredLogs.filter(l => l.workerId === worker.id);
      return { workerId: worker.id, workerName: worker.fullName, role: worker.role, totalUnits: wLogs.reduce((s,l) => s+l.quantity, 0), totalEarnings: wLogs.reduce((s, l) => s + l.wageEarned, 0) };
    }).filter(w => w.totalUnits > 0 || isCurrentCycle);
    const totalPayout = dataToRender.reduce((s, w) => s + w.totalEarnings, 0);

    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 print:hidden">
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Industrial Ledger</h2>
            <p className="text-slate-400 mt-2 font-bold uppercase text-[10px] tracking-[0.3em]">Monthly Production Summary</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <select value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))} className="bg-transparent pl-4 pr-10 py-2 outline-none font-black text-xs uppercase appearance-none cursor-pointer text-slate-900 dark:text-white text-slate-900 dark:text-slate-100">
                {availableMonths.map((m) => <option key={m.index} value={m.index}>{m.name}</option>)}
              </select>
              <div className="w-[1px] h-6 bg-slate-100 dark:bg-slate-800 mx-2" />
              <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))} className="bg-transparent pl-4 pr-10 py-2 outline-none font-black text-xs uppercase appearance-none cursor-pointer text-slate-900 dark:text-white text-slate-900 dark:text-slate-100">
                {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            {isCurrentCycle && !archive && totalPayout > 0 && (
              <button onClick={() => setShowFinalizeConfirm(true)} className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-2xl flex items-center space-x-3 shadow-xl uppercase font-black text-[10px] italic transition-all"><Lock size={16} /><span>Confirm Finalize</span></button>
            )}
            <button onClick={() => window.print()} className="bg-slate-950 dark:bg-white dark:text-black text-white px-8 py-4 rounded-2xl flex items-center space-x-3 shadow-xl uppercase font-black text-[10px] italic transition-all group"><Printer size={16} className="group-hover:scale-110 transition-transform" /><span>Print Audit</span></button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden print:hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.25em] border-b border-slate-100 dark:border-slate-800">
                  <th className="px-10 py-6">Operator</th>
                  <th className="px-10 py-6">Station</th>
                  <th className="px-10 py-6">Units</th>
                  <th className="px-10 py-6 text-right">Net Payable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {dataToRender.map(w => (
                  <tr key={w.workerId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-10 py-7 font-black text-slate-900 dark:text-white uppercase italic text-sm">{w.workerName}</td>
                    <td className="px-10 py-7 text-[10px] font-black uppercase text-slate-400 tracking-widest">{w.role.replace(/_/g, ' ')}</td>
                    <td className="px-10 py-7 font-black text-orange-600 italic">{w.totalUnits} UNITS</td>
                    <td className="px-10 py-7 text-right font-black text-slate-900 dark:text-white italic">PKR {w.totalEarnings.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-950 text-white font-black italic">
                  <td colSpan={3} className="px-10 py-8 uppercase text-lg tracking-tighter">Gross Monthly Payout:</td>
                  <td className="px-10 py-8 text-right text-3xl">PKR {totalPayout.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderModels = () => (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Industrial Registry</h2>
          <p className="text-slate-400 mt-3 font-bold uppercase text-[10px] tracking-[0.5em]">Geyser Variant Catalog & Wage Structure</p>
        </div>
        <button onClick={() => setShowAddModel(true)} className="bg-orange-600 hover:bg-orange-700 text-white px-10 py-5 rounded-[2rem] flex items-center space-x-3 shadow-2xl transition-all uppercase tracking-[0.2em] font-black text-xs italic active:scale-95 group"><Plus size={20} className="group-hover:rotate-90 transition-transform" /><span>Inject New Spec</span></button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
        {models.map(model => (
          <div key={model.id} className="bg-slate-900 dark:bg-black p-8 rounded-[3rem] shadow-2xl border-b-8 border-orange-600 relative overflow-hidden group transition-all hover:-translate-y-2">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-orange-600/20 transition-all" />
            
            <div className="flex justify-between items-start mb-8 relative z-10">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-orange-500 border border-white/10 shadow-inner"><Tag size={24} /></div>
                <div>
                  <h4 className="text-xl font-black text-white uppercase italic leading-none tracking-tighter">{model.name}</h4>
                  <p className="text-[8px] text-orange-500/60 font-black uppercase tracking-[0.3em] mt-1 italic">Industrial Design</p>
                </div>
              </div>
              <button onClick={() => setPinAction({ type: 'model', id: model.id })} className="text-white/20 hover:text-rose-500 transition-colors p-2"><Trash2 size={18} /></button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 relative z-10">
              {[
                { label: 'Weld', price: model.weldingPrice, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/10', show: model.type === 'GEYSER' },
                { label: 'Fit', price: model.fittingPrice, icon: Settings2, color: 'text-blue-500', bg: 'bg-blue-500/10', show: true },
                { label: 'Paint', price: model.paintingPrice, icon: Paintbrush, color: 'text-emerald-500', bg: 'bg-emerald-500/10', show: model.type === 'GEYSER' },
                { label: 'Pipe', price: model.pipeCuttingPrice, icon: Scissors, color: 'text-indigo-500', bg: 'bg-indigo-500/10', show: model.type === 'GEYSER' },
                { label: 'Stove', price: model.stoveMakingPrice, icon: Hammer, color: 'text-amber-500', bg: 'bg-amber-500/10', show: model.type === 'GEYSER' },
                { label: 'G.Stove', price: model.geyserStoveMakingPrice, icon: Wind, color: 'text-rose-500', bg: 'bg-rose-500/10', show: model.type === 'GEYSER' },
                { label: 'Mold', price: model.moldingPrice, icon: Box, color: 'text-cyan-500', bg: 'bg-cyan-500/10', show: model.type !== 'GEYSER' },
                { label: 'Elec', price: model.electricianPrice, icon: Zap, color: 'text-purple-500', bg: 'bg-purple-500/10', show: model.type !== 'GEYSER' }
              ].filter(p => p.show).map((p, i) => (
                <div key={i} className="flex flex-col p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all group/item">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className={`w-6 h-6 rounded-lg ${p.bg} ${p.color} flex items-center justify-center shadow-inner`}><p.icon size={12} /></div>
                    <span className="text-[7px] font-black uppercase text-white/40 tracking-widest">{p.label}</span>
                  </div>
                  <span className={`font-black italic text-xs ${p.color}`}>Rs. {p.price}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center text-[9px] font-black uppercase tracking-[0.2em] text-white/20">
              <span>Gross Labor Cost</span>
              <span className="text-white">Rs. {(model.weldingPrice + model.fittingPrice + model.paintingPrice + model.pipeCuttingPrice + model.stoveMakingPrice + model.geyserStoveMakingPrice + model.moldingPrice + model.electricianPrice).toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>

      {showAddModel && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[200] flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[4rem] shadow-2xl p-10 lg:p-14 border border-slate-800/10 overflow-y-auto max-h-[90vh]">
            <h3 className="text-3xl font-black uppercase italic tracking-tighter mb-10 text-slate-900 dark:text-white text-center">New Spec Inject</h3>
            <form onSubmit={(e) => { 
              e.preventDefault(); 
              const fd = new FormData(e.currentTarget); 
              addModel({ 
                name: fd.get('name') as string, 
                type: fd.get('type') as any,
                weldingPrice: Number(fd.get('weldingPrice')), 
                fittingPrice: Number(fd.get('fittingPrice')), 
                paintingPrice: Number(fd.get('paintingPrice')),
                pipeCuttingPrice: Number(fd.get('pipeCuttingPrice')),
                stoveMakingPrice: Number(fd.get('stoveMakingPrice')),
                geyserStoveMakingPrice: Number(fd.get('geyserStoveMakingPrice')),
                moldingPrice: Number(fd.get('moldingPrice')),
                electricianPrice: Number(fd.get('electricianPrice'))
              }); 
              setShowAddModel(false); 
            }} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Variant Designation</label>
                  <input name="name" placeholder="E.G. NG-25L PRO" required className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 rounded-3xl outline-none font-bold text-slate-900 dark:text-white border-2 border-transparent focus:border-orange-600" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Product Type</label>
                  <div className="relative">
                    <select name="type" value={newModelType} onChange={(e) => setNewModelType(e.target.value)} className="w-full px-8 py-5 rounded-3xl bg-slate-50 dark:bg-slate-800 font-black uppercase appearance-none text-slate-900 dark:text-white border-2 border-transparent focus:border-orange-600">
                        <option value="GEYSER">GEYSER</option>
                        <option value="WASHING_MACHINE">WASHING MACHINE</option>
                        <option value="DRYER">DRYER</option>
                        <option value="AIR_COOLER">AIR COOLER</option>
                        <option value="TOASTER">TOASTER</option>
                    </select>
                    <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {(newModelType === 'GEYSER' ? [
                  { name: 'weldingPrice', label: 'Welding Rate' },
                  { name: 'fittingPrice', label: 'Fitting Rate' },
                  { name: 'paintingPrice', label: 'Painting Rate' },
                  { name: 'pipeCuttingPrice', label: 'Pipe Cutting' },
                  { name: 'stoveMakingPrice', label: 'Stove Making' },
                  { name: 'geyserStoveMakingPrice', label: 'G.Stove Making' }
                ] : [
                  { name: 'moldingPrice', label: 'Molding Rate' },
                  { name: 'fittingPrice', label: 'Fitting Rate' },
                  { name: 'electricianPrice', label: 'Electrician Rate' }
                ]).map((input) => (
                  <div key={input.name} className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">{input.label}</label>
                    <input type="number" name={input.name} placeholder="PKR" required className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-3xl outline-none font-bold text-slate-900 dark:text-white border-2 border-transparent focus:border-orange-600" />
                  </div>
                ))}
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddModel(false)} className="flex-1 py-6 bg-slate-100 dark:bg-slate-800 rounded-2xl font-black uppercase text-xs tracking-widest text-slate-500 transition-all hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 py-6 bg-orange-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl italic transition-all hover:bg-orange-700 active:scale-95">Confirm Specs</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  const renderPinModal = () => (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[250] flex items-center justify-center p-6">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[3rem] p-12 border border-slate-100 dark:border-slate-800 shadow-2xl text-center">
        <Fingerprint size={48} className="mx-auto mb-6 text-rose-500" />
        <h3 className="text-2xl font-black uppercase italic mb-8">Authority Pin</h3>
        <input 
          type="password" 
          value={pinInput} 
          onChange={(e) => setPinInput(e.target.value)}
          className="w-full bg-slate-100 dark:bg-slate-800 p-6 rounded-2xl mb-8 text-center text-2xl font-black text-slate-900 dark:text-white"
          autoFocus
        />
        <div className="flex gap-4">
          <button onClick={() => setPinAction(null)} className="flex-1 p-6 bg-slate-200 dark:bg-slate-700 rounded-2xl font-black text-slate-900 dark:text-white">BACK</button>
          <button onClick={handlePinConfirm} className="flex-1 p-6 bg-orange-600 text-white rounded-2xl font-black">CONFIRM</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-10">
      {tab === 'dashboard' && renderOverview()}
      {tab === 'users' && renderUsers()}
      {tab === 'reports' && renderPayroll()}
      {tab === 'models' && renderModels()}
      {tab === 'settings' && renderSecurity()}
      {tab === 'units' && (
         <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
               <h2 className="text-3xl font-black uppercase italic tracking-tighter text-slate-900 dark:text-white">Inventory Trace</h2>
               <div className="relative">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                 <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search Serial..." className="bg-white dark:bg-slate-900 pl-12 pr-6 py-4 rounded-xl border border-slate-100 dark:border-slate-800 focus:border-orange-500 transition-all font-black text-xs text-slate-900 dark:text-white text-slate-900 dark:text-slate-50" />
               </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {units.filter(u => u.barcode.includes(searchTerm)).map(u => (
                <div key={u.id} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border-l-8 border-orange-500 group transition-all hover:scale-[1.02]">
                  <p className="text-[10px] font-black uppercase opacity-60 text-slate-400 mb-2">{models.find(m => m.id === u.modelId)?.name}</p>
                  <p className="text-xl font-black italic text-slate-900 dark:text-white mb-6">{u.barcode}</p>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">{u.currentStage.replace('_', ' ')}</p>
                  </div>
                </div>
              ))}
            </div>
         </div>
      )}
      {showAddUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200] flex items-center justify-center p-6">
           <div className="bg-white dark:bg-slate-900 p-10 lg:p-14 rounded-[4rem] w-full max-w-md shadow-2xl">
              <h3 className="text-3xl font-black uppercase italic mb-10 text-center tracking-tighter text-slate-900 dark:text-white">Enroll Staff</h3>
              <form onSubmit={e => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                addUser({
                  fullName: fd.get('name') as string,
                  username: fd.get('user') as string,
                  role: fd.get('role') as Role,
                  isActive: true
                });
                setShowAddUser(false);
              }} className="space-y-6">
                 <input name="name" placeholder="FULL NAME" className="w-full px-8 py-5 rounded-3xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white" required />
                 <input name="user" placeholder="USERNAME" className="w-full px-8 py-5 rounded-3xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white" required />
                 <div className="relative">
                    <select name="role" className="w-full px-8 py-5 rounded-3xl bg-slate-50 dark:bg-slate-800 font-black uppercase appearance-none text-slate-900 dark:text-white">
                        <option value={Role.SUPERVISOR}>SUPERVISOR</option>
                        <option value={Role.WELDER}>WELDER</option>
                        <option value={Role.FITTER}>FITTER</option>
                        <option value={Role.PAINTER}>PAINTER</option>
                        <option value={Role.PIPE_CUTTER}>PIPE CUTTER</option>
                        <option value={Role.STOVE_MAKER}>STOVE MAKER</option>
                        <option value={Role.GEYSER_STOVE_MAKER}>GEYSER STOVE MAKER</option>
                        <option value={Role.MOLDER}>MOLDER</option>
                        <option value={Role.ELECTRICIAN}>ELECTRICIAN</option>
                    </select>
                    <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                 </div>
                 <div className="flex gap-4 pt-6">
                    <button type="button" onClick={() => setShowAddUser(false)} className="flex-1 py-5 font-black uppercase text-xs text-slate-400">Cancel</button>
                    <button type="submit" className="flex-1 py-5 bg-orange-600 text-white rounded-3xl font-black uppercase text-xs italic shadow-xl">Confirm Enrollment</button>
                 </div>
              </form>
           </div>
        </div>
      )}
      {pinAction && renderPinModal()}
      {showFinalizeConfirm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[250] flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-900 p-12 rounded-[4rem] text-center max-sm shadow-2xl">
            <Archive size={48} className="mx-auto mb-6 text-orange-600" />
            <h3 className="text-3xl font-black uppercase italic mb-4 tracking-tighter text-slate-900 dark:text-white">Finalize Cycle?</h3>
            <p className="text-[10px] font-bold opacity-60 uppercase mb-12 tracking-widest leading-relaxed px-4 text-slate-400">This action resets current logs and archives wages permanently.</p>
            <div className="flex gap-4">
               <button onClick={() => setShowFinalizeConfirm(false)} className="flex-1 py-5 font-black uppercase text-xs text-slate-400">Back</button>
               <button onClick={handleFinalize} className="flex-1 py-5 bg-orange-600 text-white rounded-2xl font-black uppercase text-xs italic shadow-xl">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
