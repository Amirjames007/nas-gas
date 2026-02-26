
import React from 'react';
import { useApp } from '../context/AppContext';
import { Role } from '../pages/types';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  Settings, 
  LogOut, 
  ClipboardList,
  Moon,
  Sun,
  Banknote,
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentTab, setTab, isOpen, onClose }) => {
  const { currentUser, logout, theme, toggleTheme } = useApp();

  if (!currentUser) return null;

  const getLinks = () => {
    switch (currentUser.role) {
      case Role.ADMIN:
        return [
          { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
          { id: 'users', label: 'Crew Ops', icon: Users },
          { id: 'models', label: 'Models', icon: Settings },
          { id: 'units', label: 'Trace Inventory', icon: Package },
          { id: 'reports', label: 'Payroll', icon: Banknote },
          { id: 'settings', label: 'Security', icon: ShieldCheck },
        ];
      case Role.SUPERVISOR:
        return [
          { id: 'dashboard', label: 'Ops Desk', icon: LayoutDashboard },
          { id: 'withdraw', label: 'Payouts', icon: Banknote },
          { id: 'history', label: 'Shift Logs', icon: ClipboardList },
        ];
      default:
        return [
          { id: 'dashboard', label: 'My Yield', icon: LayoutDashboard },
          { id: 'history', label: 'History', icon: ClipboardList },
        ];
    }
  };

  const links = getLinks();

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/60 z-40 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      <aside className={`fixed inset-y-0 left-0 lg:relative z-50 h-full bg-slate-900 dark:bg-black text-white flex flex-col shadow-2xl transition-all duration-300 ease-in-out transform ${
        isOpen ? 'w-80 translate-x-0' : 'w-0 -translate-x-full lg:w-0'
      } overflow-hidden border-r border-slate-800 print:hidden`}>
        
        <div className="w-80 h-full flex flex-col">
          <div className="p-10 border-b border-slate-800 flex items-center space-x-5 shrink-0">
            <div className="w-16 h-16 bg-orange-600 rounded-2xl flex items-center justify-center font-black text-3xl shadow-[0_0_30px_rgba(234,88,12,0.4)] rotate-3 border-2 border-orange-400 shrink-0 italic">
              NG
            </div>
            <div>
              <h1 className="text-3xl font-black leading-none uppercase italic tracking-tighter">NAS GAS</h1>
              <p className="text-[10px] text-orange-400 mt-1 uppercase tracking-[0.4em] font-black opacity-80 italic">INDUSTRIAL HUB</p>
            </div>
          </div>

          <div className="flex-1 py-10 overflow-y-auto custom-scrollbar">
            <nav className="px-6 space-y-3">
              {links.map((link) => {
                const Icon = link.icon;
                const active = currentTab === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => {
                      setTab(link.id);
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={`w-full flex items-center space-x-5 px-6 py-5 rounded-2xl transition-all duration-300 group whitespace-nowrap ${
                      active 
                        ? 'bg-orange-600 text-white shadow-2xl shadow-orange-600/30 scale-[1.02]' 
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon size={24} className={`${active ? 'text-white' : 'text-slate-500 group-hover:text-orange-400'}`} />
                    <span className="font-black text-sm uppercase tracking-widest italic">{link.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-8 border-t border-slate-800 space-y-6 shrink-0">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center justify-center space-x-3 px-4 py-4 rounded-2xl bg-slate-800/40 hover:bg-slate-800 transition-colors text-slate-300 whitespace-nowrap"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
              <span className="text-[10px] font-black uppercase tracking-[0.25em]">{theme === 'light' ? 'NIGHT OPS' : 'DAY OPS'}</span>
            </button>
            
            <button
              onClick={logout}
              className="w-full flex items-center space-x-4 px-6 py-5 rounded-2xl text-rose-400 hover:bg-rose-500/10 transition-colors group whitespace-nowrap"
            >
              <LogOut size={24} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-black text-sm uppercase tracking-widest italic">System Exit</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
