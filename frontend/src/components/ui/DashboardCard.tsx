import React from 'react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendColor?: string;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({ 
  title, 
  value, 
  icon, 
  trend, 
  trendColor = 'text-slate-400' 
}) => {
  return (
    <div className="glass-panel-interactive p-6 group relative overflow-hidden">
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-gradient-primary rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-2xl"></div>
      
      <div className="flex justify-between items-start mb-6 relative z-10">
        <h3 className="text-slate-300 font-medium text-sm tracking-wide uppercase">{title}</h3>
        <div className="p-2.5 rounded-xl bg-black/30 border border-white/5 shadow-inner group-hover:shadow-[0_0_15px_rgba(0,229,255,0.2)] transition-shadow duration-300">
          {icon}
        </div>
      </div>
      
      <div className="flex flex-col relative z-10">
        <h2 className="text-4xl font-bold text-white tracking-tight drop-shadow-sm">{value}</h2>
        {trend && (
          <div className="mt-3 flex items-center">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full bg-black/30 border border-white/5 ${trendColor}`}>{trend}</span>
          </div>
        )}
      </div>
    </div>
  );
};
