import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const Layout: React.FC = () => {
  return (
    <div className="flex h-screen bg-[var(--color-bg-deep)] text-slate-200 font-sans selection:bg-brand-cyan/30">
      
      {/* Dynamic Animated Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-brand-cyan/10 blur-[120px] mix-blend-screen animate-blob"></div>
        <div className="absolute top-[20%] -right-[10%] w-[40vw] h-[40vw] rounded-full bg-brand-purple/10 blur-[120px] mix-blend-screen animate-blob" style={{ animationDelay: '2s' }}></div>
        <div className="absolute -bottom-[20%] left-[20%] w-[60vw] h-[60vw] rounded-full bg-brand-danger/5 blur-[150px] mix-blend-screen animate-blob" style={{ animationDelay: '4s' }}></div>
      </div>

      <Sidebar />
      <div className="flex-1 flex flex-col ml-64 overflow-hidden relative z-10">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 relative">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
