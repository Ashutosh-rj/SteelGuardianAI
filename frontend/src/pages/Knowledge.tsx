import React, { useState } from 'react';
import { BookOpen, Search, FileText, Database, Upload } from 'lucide-react';

export const Knowledge: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100 flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-indigo-400" />
            Knowledge Base
          </h1>
          <p className="text-slate-400 mt-1">Manage SOPs, manuals, and graph embeddings for the AI RAG system.</p>
        </div>
        
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors font-medium">
          <Upload className="h-4 w-4" />
          Upload Document
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Sidebar: Stats & Graph Info */}
        <div className="space-y-6">
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2 mb-4">
              <Database className="h-5 w-5 text-indigo-400" />
              Vector Database
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Engine</p>
                <p className="text-sm text-slate-200 font-medium">ChromaDB + BAAI/bge-large</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Indexed Documents</p>
                <p className="text-2xl text-slate-100 font-bold">1,432</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Last Sync</p>
                <p className="text-sm text-slate-200 font-medium">Today, 04:30 AM</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content: Search & List */}
        <div className="lg:col-span-3 bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 flex flex-col">
          
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Standard Operating Procedures (SOPs)..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          <div className="flex-1 space-y-4">
            {/* Mocked Document List */}
            {[
              { id: 1, title: 'Furnace Heating Element Replacement SOP', rev: 'v2.4', date: 'Oct 12, 2025' },
              { id: 2, title: 'Cooling Pump Vibration Thresholds Matrix', rev: 'v1.1', date: 'Jan 05, 2026' },
              { id: 3, title: 'High-Pressure Valve Calibration Manual', rev: 'v3.0', date: 'Mar 22, 2026' },
            ].map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-4 bg-slate-800/80 hover:bg-slate-700/50 border border-slate-700 rounded-lg transition-colors cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-indigo-500/10 rounded-lg">
                    <FileText className="h-6 w-6 text-indigo-400" />
                  </div>
                  <div>
                    <h4 className="text-slate-200 font-medium">{doc.title}</h4>
                    <p className="text-sm text-slate-400">Revision {doc.rev} • Updated {doc.date}</p>
                  </div>
                </div>
                <button className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">
                  View Embeddings
                </button>
              </div>
            ))}
            
            <div className="pt-4 text-center">
              <p className="text-sm text-slate-500">Showing top 3 recently accessed documents.</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
