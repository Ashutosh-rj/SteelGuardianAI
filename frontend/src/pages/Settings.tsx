import React from 'react';
import { Settings as SettingsIcon, Shield, Server, Bell, Database } from 'lucide-react';

export const Settings: React.FC = () => {
  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in duration-500">
      
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-100 flex items-center gap-3">
          <SettingsIcon className="h-8 w-8 text-slate-400" />
          System Configuration
        </h1>
        <p className="text-slate-400 mt-1">Manage global thresholds, RBAC policies, and AI agent parameters.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* ML / AI Settings */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-200 font-semibold border-b border-slate-700 pb-2">
            <Server className="h-5 w-5 text-blue-400" />
            AI & Machine Learning
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <label className="text-sm font-medium text-slate-300">Failure Prediction Threshold</label>
                <p className="text-xs text-slate-500">Auto-escalate alerts above this %</p>
              </div>
              <input type="number" defaultValue={75} className="w-20 bg-slate-900 border border-slate-700 rounded px-3 py-1 text-slate-200 text-right" />
            </div>
            
            <div className="flex justify-between items-center">
              <div>
                <label className="text-sm font-medium text-slate-300">RAG Alpha Parameter</label>
                <p className="text-xs text-slate-500">BM25 (0.0) vs Vector (1.0) fusion</p>
              </div>
              <input type="number" step="0.1" defaultValue={0.5} className="w-20 bg-slate-900 border border-slate-700 rounded px-3 py-1 text-slate-200 text-right" />
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded bg-slate-900 border-slate-700 text-blue-500 focus:ring-blue-500/50" />
                <span className="text-sm text-slate-300">Enable SHAP Auto-explanations</span>
              </label>
            </div>
          </div>
        </div>

        {/* Database & Graph */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-200 font-semibold border-b border-slate-700 pb-2">
            <Database className="h-5 w-5 text-indigo-400" />
            Ontology & Data
          </div>
          
          <div className="space-y-4">
            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded bg-slate-900 border-slate-700 text-indigo-500 focus:ring-indigo-500/50" />
                <span className="text-sm text-slate-300">Allow Learning Agent to modify Neo4j weights</span>
              </label>
            </div>
            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded bg-slate-900 border-slate-700 text-indigo-500 focus:ring-indigo-500/50" />
                <span className="text-sm text-slate-300">Sync with ERP Inventory daily</span>
              </label>
            </div>
          </div>
        </div>

        {/* Access Control */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-200 font-semibold border-b border-slate-700 pb-2">
            <Shield className="h-5 w-5 text-emerald-400" />
            Role-Based Access
          </div>
          
          <div className="space-y-4">
            <p className="text-sm text-slate-400 mb-4">You are logged in as an <span className="font-bold text-slate-200">Admin</span>.</p>
            <button className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded transition-colors text-sm font-medium">
              Manage Users & Roles
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-200 font-semibold border-b border-slate-700 pb-2">
            <Bell className="h-5 w-5 text-yellow-400" />
            Notifications
          </div>
          
          <div className="space-y-4 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded bg-slate-900 border-slate-700 text-yellow-500 focus:ring-yellow-500/50" />
              <span className="text-sm text-slate-300">Email alerts on CRITICAL severity</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded bg-slate-900 border-slate-700 text-yellow-500 focus:ring-yellow-500/50" />
              <span className="text-sm text-slate-300">SMS alerts on Failure &gt; 90%</span>
            </label>
          </div>
        </div>

      </div>

      <div className="flex justify-end mt-8">
        <button className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors">
          Save Configuration
        </button>
      </div>

    </div>
  );
};
