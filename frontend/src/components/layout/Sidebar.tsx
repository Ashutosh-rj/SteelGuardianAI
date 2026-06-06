import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquare, 
  BrainCircuit, 
  Wrench, 
  BookOpen, 
  Settings,
  ShieldAlert
} from 'lucide-react';
import { useStore } from '../../store/useStore';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/copilot', label: 'AI Copilot', icon: MessageSquare },
  { path: '/predictions', label: 'ML Predictions', icon: BrainCircuit },
  { path: '/maintenance', label: 'Maintenance', icon: Wrench },
  { path: '/knowledge', label: 'Knowledge Base', icon: BookOpen },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { currentEquipmentId, setCurrentEquipmentId } = useStore();

  return (
    <aside className="w-64 bg-[var(--color-bg-panel)] backdrop-blur-3xl border-r border-[var(--color-glass-border)] flex flex-col h-screen fixed left-0 top-0 z-30 shadow-2xl">
      
      {/* Brand */}
      <div className="h-20 flex items-center px-6 border-b border-[var(--color-glass-border)] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-cyan/10 to-transparent pointer-events-none"></div>
        <ShieldAlert className="h-8 w-8 text-brand-cyan mr-3 drop-shadow-[0_0_8px_rgba(0,229,255,0.8)]" />
        <span className="text-xl font-bold text-gradient tracking-wide">
          SteelGuardian
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                  isActive 
                    ? 'bg-brand-cyan/10 border border-brand-cyan/30 shadow-[inset_0_0_20px_rgba(0,229,255,0.1)]' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent hover:border-white/10'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-5 w-5 mr-3 flex-shrink-0 transition-colors duration-300 ${isActive ? 'text-brand-cyan' : 'group-hover:text-brand-purple'}`} />
                  <span className={`font-medium text-sm transition-colors duration-300 ${isActive ? 'text-white glow-text' : ''}`}>{item.label}</span>
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-cyan shadow-[0_0_10px_#00E5FF]"></div>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Global Equipment Selector */}
      <div className="p-5 border-t border-[var(--color-glass-border)] bg-black/20 backdrop-blur-md">
        <label className="block text-[10px] font-bold text-brand-purple uppercase tracking-widest mb-3">
          Target Asset Context
        </label>
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-cyan to-brand-purple rounded-xl opacity-30 group-hover:opacity-100 transition duration-500 blur"></div>
          <select
            value={currentEquipmentId || ''}
            onChange={(e) => setCurrentEquipmentId(e.target.value)}
            className="relative w-full bg-slate-900 border border-[var(--color-glass-border)] rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-0 appearance-none cursor-pointer transition-colors hover:bg-slate-800"
          >
            <option value="" disabled>Select Equipment...</option>
            <option value="EQ-FURNACE-01">EQ-FURNACE-01</option>
            <option value="EQ-MILL-02">EQ-MILL-02</option>
            <option value="EQ-PUMP-05">EQ-PUMP-05</option>
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>
      </div>

    </aside>
  );
};
