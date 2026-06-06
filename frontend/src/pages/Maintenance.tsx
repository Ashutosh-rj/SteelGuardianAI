import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, PenTool, CheckCircle, XCircle } from 'lucide-react';
import { fetchMaintenancePlans } from '../services/api';
import type { MaintenancePlan } from '../types/api';

export const Maintenance: React.FC = () => {
  const [plans, setPlans] = useState<MaintenancePlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const data = await fetchMaintenancePlans();
        setPlans(data);
      } catch (err) {
        console.error("Failed to load maintenance plans", err);
      } finally {
        setLoading(false);
      }
    };
    loadPlans();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"><CheckCircle className="w-3 h-3 mr-1"/> Completed</span>;
      case 'in_progress':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30"><Clock className="w-3 h-3 mr-1 animate-pulse"/> In Progress</span>;
      case 'cancelled':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-500/20 text-slate-400 border border-slate-500/30"><XCircle className="w-3 h-3 mr-1"/> Cancelled</span>;
      case 'scheduled':
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30"><CalendarIcon className="w-3 h-3 mr-1"/> Scheduled</span>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100 flex items-center gap-3">
            <PenTool className="h-8 w-8 text-emerald-400" />
            Maintenance Schedule
          </h1>
          <p className="text-slate-400 mt-1">AI-generated and operator-approved repair plans.</p>
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase bg-slate-900/50 border-b border-slate-700">
              <tr>
                <th scope="col" className="px-6 py-4">Status</th>
                <th scope="col" className="px-6 py-4">Equipment ID</th>
                <th scope="col" className="px-6 py-4">Proposed Date</th>
                <th scope="col" className="px-6 py-4">Est. Duration</th>
                <th scope="col" className="px-6 py-4">Primary Task</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    <div className="flex justify-center mb-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-500"></div>
                    </div>
                    Loading schedules...
                  </td>
                </tr>
              ) : plans.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    No active maintenance plans.
                  </td>
                </tr>
              ) : (
                plans.map((plan) => (
                  <tr key={plan.id} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(plan.status)}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-200">
                      {plan.equipment_id}
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {new Date(plan.schedule_json.proposed_date).toLocaleDateString('en-US', { 
                        weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                      })}
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {plan.estimated_duration_hours} hrs
                    </td>
                    <td className="px-6 py-4 text-slate-300 max-w-xs truncate" title={plan.tasks_json[0]?.action}>
                      {plan.tasks_json[0]?.action || "Pending specific task assignment"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
