import React from 'react';
import { AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import type { Alert } from '../../types/api';

interface AlertListProps {
  alerts: Alert[];
}

export const AlertList: React.FC<AlertListProps> = ({ alerts }) => {
  const navigate = useNavigate();
  const { setCurrentEquipmentId } = useStore();

  const handleInvestigate = (equipmentId: string) => {
    setCurrentEquipmentId(equipmentId);
    navigate('/copilot');
  };

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500 glass-panel-interactive">
        <div className="relative">
          <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full"></div>
          <div className="relative p-4 bg-black/40 rounded-full mb-4 border border-emerald-500/20 shadow-[inset_0_0_15px_rgba(16,185,129,0.1)]">
            <AlertTriangle className="h-8 w-8 text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
          </div>
        </div>
        <p className="tracking-wide font-medium">No active alerts. Plant operating normally.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {alerts.map((alert) => (
        <div 
          key={alert.id}
          className={`p-5 rounded-xl border flex items-start gap-4 transition-all duration-300 group hover:-translate-y-1 hover:shadow-xl relative overflow-hidden backdrop-blur-md
            ${alert.severity === 'CRITICAL' 
              ? 'bg-brand-danger/5 border-brand-danger/30 shadow-[0_0_15px_rgba(255,51,102,0.1)] hover:shadow-[0_0_20px_rgba(255,51,102,0.2)] hover:border-brand-danger/60' 
              : alert.severity === 'HIGH'
              ? 'bg-orange-500/5 border-orange-500/30 shadow-[0_0_15px_rgba(249,115,22,0.1)] hover:shadow-[0_0_20px_rgba(249,115,22,0.2)] hover:border-orange-500/60'
              : 'bg-yellow-500/5 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.1)] hover:shadow-[0_0_20px_rgba(234,179,8,0.2)] hover:border-yellow-500/60'
            }`}
        >
          {/* Subtle background glow based on severity */}
          <div className={`absolute top-0 right-0 w-32 h-32 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-700 blur-3xl
            ${alert.severity === 'CRITICAL' ? 'bg-brand-danger' 
            : alert.severity === 'HIGH' ? 'bg-orange-500' 
            : 'bg-yellow-500'
          }`}></div>

          <div className={`p-3 rounded-2xl shrink-0 border relative z-10
            ${alert.severity === 'CRITICAL' ? 'bg-brand-danger/20 text-brand-danger border-brand-danger/30 shadow-[0_0_10px_rgba(255,51,102,0.3)]' 
              : alert.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.3)]' 
              : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.3)]'
            }`}>
            <AlertTriangle className="h-6 w-6" />
          </div>
          
          <div className="flex-1 min-w-0 relative z-10">
            <div className="flex justify-between items-start mb-2">
              <h4 className="text-slate-100 font-bold truncate pr-4 text-base tracking-wide">{alert.type}</h4>
              <span className="text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full bg-black/60 text-slate-300 shrink-0 border border-white/10 shadow-inner">
                {alert.equipment_id}
              </span>
            </div>
            
            <p className="text-sm text-slate-300 mb-4 line-clamp-2 leading-relaxed">{alert.message}</p>
            
            <div className="flex items-center justify-between mt-auto">
              <div className="flex items-center text-xs font-medium text-slate-400 bg-black/30 px-2 py-1 rounded-md border border-white/5">
                <Clock className="h-3.5 w-3.5 mr-1.5" />
                {new Date(alert.triggered_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </div>
              
              <button 
                onClick={() => handleInvestigate(alert.equipment_id)}
                className="flex items-center text-xs font-bold text-brand-cyan hover:text-white transition-colors duration-300 group/btn bg-brand-cyan/10 hover:bg-brand-cyan px-3 py-1.5 rounded-lg border border-brand-cyan/30 shadow-[0_0_10px_rgba(0,229,255,0.1)] hover:shadow-[0_0_15px_rgba(0,229,255,0.5)]"
              >
                Investigate with AI
                <ArrowRight className="h-3.5 w-3.5 ml-1.5 transform group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
