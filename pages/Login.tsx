
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Scanner from '../components/Scanner';
import { ScanLine, AlertCircle, LockKeyhole, Key, Fingerprint } from 'lucide-react';

const Login: React.FC = () => {
  const { login, masterPin, updateAdminCredentials } = useApp();
  const [method, setMethod] = useState<'admin' | 'worker'>('worker');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryPin, setRecoveryPin] = useState('');
  const [newAdminUser, setNewAdminUser] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = login(username, password);
    if (!success) setError('ACCESS DENIED');
  };

  const handleWorkerLogin = (barcode: string) => {
    setError('');
    const success = login('', '', barcode);
    if (!success) setError('AUTH FAILURE');
  };

  const handleRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    if (recoveryPin === masterPin) {
      updateAdminCredentials(newAdminUser, newAdminPass);
      setIsRecovering(false);
      setUsername(newAdminUser);
      setPassword(newAdminPass);
      setError('Credentials Updated. Login now.');
    } else {
      setError('INVALID RECOVERY PIN');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 lg:p-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-orange-950/20 via-slate-950 to-black overflow-x-hidden">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[4rem] shadow-2xl overflow-hidden border border-slate-800/10 relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600" />
        
        <div className="p-12 lg:p-16 pt-16 text-center">
          <div className="w-24 h-24 bg-slate-950 dark:bg-black rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl border-4 border-orange-600 rotate-3">
            <span className="text-4xl font-black text-orange-600 italic tracking-tighter">NG</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">NAS GAS</h1>
        </div>

        <div className="px-10 pb-16">
          {!isRecovering ? (
            <>
              <div className="flex bg-slate-100 dark:bg-slate-800 p-2 rounded-3xl mb-8">
                <button onClick={() => { setMethod('worker'); setError(''); }} className={`flex-1 flex items-center justify-center space-x-3 py-4 rounded-2xl transition-all ${method === 'worker' ? 'bg-white dark:bg-slate-700 text-orange-600 shadow-xl font-black uppercase text-[10px] italic' : 'text-slate-400 font-bold uppercase text-[10px]'}`}><ScanLine size={16} /><span>Badge</span></button>
                <button onClick={() => { setMethod('admin'); setError(''); }} className={`flex-1 flex items-center justify-center space-x-3 py-4 rounded-2xl transition-all ${method === 'admin' ? 'bg-white dark:bg-slate-700 text-orange-600 shadow-xl font-black uppercase text-[10px] italic' : 'text-slate-400 font-bold uppercase text-[10px]'}`}><LockKeyhole size={16} /><span>Admin</span></button>
              </div>

              {error && <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 rounded-2xl flex items-center space-x-4 text-[10px] font-black uppercase tracking-widest"><AlertCircle size={20} /><span>{error}</span></div>}

              {method === 'admin' ? (
                <form onSubmit={handleAdminLogin} className="space-y-6">
                  <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-black text-base" placeholder="ID HANDLE" />
                  <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-black text-base" placeholder="••••••••" />
                  <button type="submit" className="w-full bg-slate-950 dark:bg-white dark:text-black hover:bg-black text-white font-black py-6 rounded-2xl transition-all uppercase tracking-[0.3em] text-[10px] italic">Confirm Login</button>
                  <button type="button" onClick={() => setIsRecovering(true)} className="w-full text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-orange-600 transition-colors">Forgot Credentials?</button>
                </form>
              ) : (
                <div className="animate-in fade-in zoom-in duration-700">
                  <Scanner onScan={handleWorkerLogin} title="Optical ID Scan" />
                </div>
              )}
            </>
          ) : (
            <form onSubmit={handleRecovery} className="space-y-6 animate-in slide-in-from-bottom-5">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-orange-100 dark:bg-orange-950/30 rounded-2xl flex items-center justify-center mx-auto mb-4 text-orange-600"><Fingerprint size={32} /></div>
                <h3 className="text-xl font-black uppercase italic text-slate-900 dark:text-white">Admin Recovery</h3>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-2">Enter Master PIN to reset access</p>
              </div>
              <input type="password" required value={recoveryPin} onChange={(e) => setRecoveryPin(e.target.value)} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-black text-xl text-center border-2 border-orange-200 dark:border-orange-900/50" placeholder="MASTER PIN" />
              <div className="space-y-3">
                <input type="text" required value={newAdminUser} onChange={(e) => setNewAdminUser(e.target.value)} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-black text-xs" placeholder="NEW USERNAME" />
                <input type="password" required value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-black text-xs" placeholder="NEW PASSWORD" />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsRecovering(false)} className="flex-1 py-5 font-black uppercase text-[10px] text-slate-400">Cancel</button>
                <button type="submit" className="flex-1 bg-orange-600 text-white font-black py-5 rounded-2xl transition-all uppercase text-[10px] italic shadow-xl">Reset Access</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
