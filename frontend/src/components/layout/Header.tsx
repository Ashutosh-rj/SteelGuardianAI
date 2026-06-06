import React from 'react';
import { Bell, User, Search, Menu } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="h-20 bg-[var(--color-bg-panel)] backdrop-blur-2xl border-b border-[var(--color-glass-border)] flex items-center justify-between px-8 sticky top-0 z-20 shadow-lg">
      
      {/* Left side: Mobile Menu & Global Search */}
      <div className="flex items-center gap-6 flex-1">
        <button className="p-2 text-slate-400 hover:text-brand-cyan md:hidden transition-colors">
          <Menu className="h-6 w-6" />
        </button>
        
        <div className="max-w-xl w-full relative hidden md:block group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-cyan to-brand-purple rounded-full opacity-0 group-focus-within:opacity-30 transition duration-500 blur"></div>
          <div className="relative flex items-center">
            <Search className="absolute left-4 h-5 w-5 text-slate-400 group-focus-within:text-brand-cyan transition-colors" />
            <input 
              type="text" 
              placeholder="Search assets, SOPs, or alerts (Press '/' to focus)" 
              className="w-full bg-black/40 border border-[var(--color-glass-border)] rounded-full pl-12 pr-6 py-2.5 text-sm text-slate-200 focus:outline-none focus:bg-black/60 transition-all placeholder:text-slate-500 shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* Right side: Actions & Profile */}
      <div className="flex items-center gap-6">
        
        {/* Notifications */}
        <button className="relative p-2.5 text-slate-400 hover:text-brand-cyan hover:bg-white/5 rounded-xl transition-all duration-300">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-brand-danger rounded-full shadow-[0_0_8px_#FF3366] animate-pulse"></span>
        </button>

        <div className="w-px h-8 bg-[var(--color-glass-border)]"></div>

        {/* Profile Dropdown trigger */}
        <button className="flex items-center gap-3 p-1.5 pr-4 rounded-full hover:bg-white/5 transition-all duration-300 border border-transparent hover:border-[var(--color-glass-border)]">
          <div className="h-10 w-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold shadow-[0_0_15px_rgba(0,229,255,0.4)] ring-2 ring-white/10">
            E
          </div>
          <div className="hidden md:flex flex-col items-start">
            <span className="text-sm font-semibold text-slate-100 leading-none mb-1 tracking-wide">Engineer User</span>
            <span className="text-[11px] font-medium text-brand-purple uppercase tracking-wider leading-none">Maintenance</span>
          </div>
        </button>
        
      </div>
    </header>
  );
};
