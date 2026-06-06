import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, Activity, Wrench, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import type { Equipment } from '../../types/api';

interface EquipmentHealthTableProps {
  equipment: Equipment[];
}

export const EquipmentHealthTable: React.FC<EquipmentHealthTableProps> = ({ equipment }) => {
  const navigate = useNavigate();
  const { setCurrentEquipmentId } = useStore();

  const handlePredictiveRouting = (equipmentId: string) => {
    setCurrentEquipmentId(equipmentId);
    navigate('/predictions');
  };

  if (equipment.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500 glass-panel-interactive">
        <div className="p-4 bg-black/40 rounded-full mb-4 border border-white/5 shadow-inner">
          <Wrench className="h-8 w-8 text-slate-600" />
        </div>
        <p className="tracking-wide">No equipment profiles found in database.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--color-glass-border)] bg-black/20 backdrop-blur-md shadow-2xl">
      <table className="w-full text-sm text-left">
        <thead className="text-[10px] text-brand-cyan uppercase bg-black/40 border-b border-[var(--color-glass-border)] tracking-widest">
          <tr>
            <th scope="col" className="px-6 py-4 font-bold">Asset ID</th>
            <th scope="col" className="px-6 py-4 font-bold">Type / Location</th>
            <th scope="col" className="px-6 py-4 font-bold">Status</th>
            <th scope="col" className="px-6 py-4 font-bold">Health Profile</th>
            <th scope="col" className="px-6 py-4 text-right font-bold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-glass-border)]">
          {equipment.map((eq) => {
            const mockHealth = eq.status === 'offline' ? 0 : Math.floor(Math.random() * 20) + 80;
            const isWarning = mockHealth < 85;

            return (
              <tr key={eq.id} className="hover:bg-brand-cyan/5 transition-colors duration-300 group">
                <td className="px-6 py-4 font-medium text-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-brand-cyan shadow-[0_0_8px_#00E5FF]"></div>
                    <span className="tracking-wide">{eq.id}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-slate-200 font-medium">{eq.type}</div>
                  <div className="text-[11px] text-slate-500 uppercase tracking-wider mt-1">{eq.location}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border
                    ${eq.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 
                      eq.status === 'maintenance' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.2)]' : 
                      'bg-slate-500/10 text-slate-400 border-slate-500/30'}`}>
                    {eq.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3 w-48">
                    <div className="flex-1 bg-black/40 rounded-full h-1.5 overflow-hidden border border-white/5">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${isWarning ? 'bg-brand-danger shadow-[0_0_8px_#FF3366]' : 'bg-emerald-500 shadow-[0_0_8px_#10B981]'}`}
                        style={{ width: `${mockHealth}%` }}
                      ></div>
                    </div>
                    <span className={`text-xs font-bold w-8 ${isWarning ? 'text-brand-danger glow-text' : 'text-emerald-400'}`}>
                      {mockHealth}%
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => handlePredictiveRouting(eq.id)}
                    className="inline-flex items-center justify-center p-2 text-slate-400 hover:text-brand-cyan hover:bg-brand-cyan/10 rounded-xl transition-all duration-300 border border-transparent hover:border-brand-cyan/30 group/btn"
                    title="View ML Predictions"
                  >
                    <BrainCircuit className="h-4 w-4" />
                    <ArrowUpRight className="h-3 w-3 ml-1 opacity-0 -translate-y-1 group-hover/btn:opacity-100 group-hover/btn:translate-y-0 transition-all" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
