import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Cpu, TrendingDown } from 'lucide-react';
import { useStore } from '../store/useStore';
import { DashboardCard } from '../components/ui/DashboardCard';
import { AlertList } from '../components/dashboard/AlertList';
import { EquipmentHealthTable } from '../components/dashboard/EquipmentHealthTable';
import { fetchActiveAlerts, fetchEquipmentList } from '../services/api';
import type { Alert, Equipment } from '../types/api';

export const Dashboard: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize store and fetch data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [alertsData, equipmentData] = await Promise.all([
          fetchActiveAlerts(),
          fetchEquipmentList()
        ]);
        setAlerts(alertsData);
        setEquipment(equipmentData);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadDashboardData();
    // Simulate real-time polling every 30s
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[500px]">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 border-t-2 border-brand-cyan rounded-full animate-spin"></div>
          <div className="absolute inset-2 border-r-2 border-brand-purple rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          <div className="absolute inset-4 bg-brand-cyan/20 rounded-full blur-md animate-pulse"></div>
        </div>
        <p className="mt-6 text-brand-cyan font-mono tracking-widest text-sm animate-pulse">INITIALIZING NEURAL LINK...</p>
      </div>
    );
  }

  // Derived metrics
  const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL').length;
  const offlineEquipment = equipment.filter(e => e.status === 'offline').length;
  const totalEquipment = equipment.length;
  const averageHealth = 85.5; // In reality, fetch from aggregated metrics API

  return (
    <div className="space-y-8 animate-in fade-in duration-700 slide-in-from-bottom-4">
      
      {/* Page Header */}
      <div className="flex justify-between items-end relative z-10">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">Plant Overview</h1>
          <p className="text-brand-cyan mt-2 font-medium tracking-wide">Real-time neural status of all monitored assets.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        <DashboardCard 
          title="Critical Alerts" 
          value={criticalAlerts.toString()} 
          icon={<AlertTriangle className="text-brand-danger h-7 w-7 drop-shadow-[0_0_8px_#FF3366]" />}
          trend={criticalAlerts > 0 ? '+2 from yesterday' : 'All clear'}
          trendColor={criticalAlerts > 0 ? 'text-brand-danger' : 'text-emerald-400'}
        />
        <DashboardCard 
          title="Monitored Assets" 
          value={totalEquipment.toString()} 
          icon={<Cpu className="text-brand-cyan h-7 w-7 drop-shadow-[0_0_8px_#00E5FF]" />}
          trend="100% Coverage"
          trendColor="text-brand-cyan"
        />
        <DashboardCard 
          title="Avg. Plant Health" 
          value={`${averageHealth}%`} 
          icon={<Activity className="text-emerald-400 h-7 w-7 drop-shadow-[0_0_8px_#10B981]" />}
          trend="-2.1% this week"
          trendColor="text-yellow-400"
        />
        <DashboardCard 
          title="Offline Assets" 
          value={offlineEquipment.toString()} 
          icon={<TrendingDown className="text-orange-400 h-7 w-7 drop-shadow-[0_0_8px_#F97316]" />}
          trend="1 scheduled maintenance"
          trendColor="text-slate-400"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        
        {/* Left Column: Equipment Table */}
        <div className="lg:col-span-2 glass-panel p-6 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-cyan/5 rounded-full blur-3xl -z-10"></div>
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3 tracking-wide">
            <Cpu className="h-6 w-6 text-brand-cyan drop-shadow-[0_0_8px_rgba(0,229,255,0.8)]" />
            Asset Health Matrix
          </h2>
          <EquipmentHealthTable equipment={equipment} />
        </div>

        {/* Right Column: Active Alerts */}
        <div className="glass-panel p-6 overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-brand-danger/5 rounded-full blur-3xl -z-10"></div>
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3 tracking-wide">
            <AlertTriangle className="h-6 w-6 text-brand-danger drop-shadow-[0_0_8px_rgba(255,51,102,0.8)]" />
            Active Triage Queue
          </h2>
          <AlertList alerts={alerts} />
        </div>

      </div>
    </div>
  );
};
