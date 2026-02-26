
import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import SupervisorDashboard from './pages/SupervisorDashboard';
import { Role } from './pages/types';
import { Activity, Menu, X } from 'lucide-react';

const SetupAdmin: React.FC = () => {
  const { initMaster } = useApp();
  const handleSetup = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    initMaster({
      fullName: formData.get('fullName') as string,
      username: formData.get('username') as string,
      password: formData.get('password') as string,
      role: Role.ADMIN,
      isActive: true
    }, formData.get('password') as string);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-orange-950/30 via-slate-950 to-black">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[4rem] shadow-2xl p-12 lg:p-16 relative">
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-orange-600 text-white rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl rotate-6 border-4 border-white text-5xl font-black italic">NG</div>
          <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Init Ops</h1>
        </div>
        <form onSubmit={handleSetup} className="space-y-6">
          <input name="fullName" placeholder="ADMIN FULL NAME" required className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 rounded-3xl outline-none font-black text-slate-900 dark:text-white" />
          <input name="username" placeholder="MASTER HANDLE" required className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 rounded-3xl outline-none font-black text-slate-900 dark:text-white" />
          <input name="password" type="password" placeholder="SECURE PIN" required className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 rounded-3xl outline-none font-black text-slate-900 dark:text-white" />
          <button type="submit" className="w-full bg-slate-950 dark:bg-white dark:text-black text-white font-black py-6 rounded-3xl transition-all uppercase tracking-[0.3em] text-xs italic">Confirm Setup</button>
        </form>
      </div>
    </div>
  );
};

const MainContent: React.FC = () => {
  const { currentUser, users } = useApp();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  if (!users.some(u => u.role === Role.ADMIN)) return <SetupAdmin />;
  if (!currentUser) return <Login />;

  const renderDashboard = () => {
    switch (currentUser.role) {
      case Role.ADMIN:
        return <AdminDashboard tab={currentTab} />;
      case Role.SUPERVISOR:
        return <SupervisorDashboard tab={currentTab} />;
      default:
        return <WorkerDashboard tab={currentTab} />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-slate-950">
      <Sidebar currentTab={currentTab} setTab={setCurrentTab} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        <header className="h-28 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between px-10 lg:px-20 z-10 print:hidden">
          <div className="flex items-center space-x-6">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-600 dark:text-slate-300 shadow-sm">{isSidebarOpen ? <X size={24} /> : <Menu size={24} />}</button>
            <div className="flex items-center space-x-4">
              <Activity className="text-orange-600 hidden sm:block" size={32} />
              <div><h2 className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">{currentTab.replace('-', ' ')}</h2><p className="text-[10px] text-slate-400 uppercase tracking-[0.4em] font-black mt-2">NG Terminal</p></div>
            </div>
          </div>
          <div className="flex items-center space-x-3 lg:space-x-6">
            <div className="text-right hidden sm:block"><p className="text-base font-black text-slate-900 dark:text-white uppercase italic leading-none">{currentUser.fullName}</p><p className="text-[10px] text-orange-600 uppercase tracking-widest font-black mt-2 opacity-80">{currentUser.role}</p></div>
            <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-[1.5rem] bg-slate-950 border-2 border-slate-900 flex items-center justify-center text-orange-600 italic font-black text-xl">{currentUser.fullName.charAt(0)}</div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-950/50 p-6 lg:p-20 custom-scrollbar print:p-0">
          <div className="max-w-[1600px] mx-auto">
            {renderDashboard()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
