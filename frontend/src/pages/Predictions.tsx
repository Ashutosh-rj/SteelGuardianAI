import React, { useState, useEffect } from 'react';
import { Activity, BrainCircuit, TrendingDown, AlertCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { fetchModelExplanation } from '../services/api';
import { SHAPWaterfallChart } from '../components/ml/SHAPWaterfallChart';
import type { ExplainabilityResponse } from '../types/api';

export const Predictions: React.FC = () => {
  const { currentEquipmentId } = useStore();
  const [explanation, setExplanation] = useState<ExplainabilityResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentEquipmentId) return;

    const loadExplanation = async () => {
      setLoading(true);
      setError(null);
      try {
        // In a real scenario, we'd fetch the latest sensor readings first,
        // then pass them to the /explain endpoint. For this UI mockup, 
        // we'll send a dummy payload that the backend FailurePredictor expects.
        const payload = {
          equipment_id: currentEquipmentId,
          sensor_values: {
            temperature: 185.2,
            vibration: 2.8,
            pressure: 105.0,
            rpm: 3600.0,
            current: 45.5,
            power_kw: 250.0,
            temp_gradient: 1.2,
            vib_rolling_mean: 2.6,
            vib_rolling_std: 0.4
          }
        };
        const data = await fetchModelExplanation(payload);
        setExplanation(data);
      } catch (err: any) {
        console.error("Failed to fetch ML explanation", err);
        setError(err.message || "Failed to load prediction data.");
      } finally {
        setLoading(false);
      }
    };

    loadExplanation();
  }, [currentEquipmentId]);

  if (!currentEquipmentId) {
    return (
      <div className="flex flex-col items-center justify-center h-[600px] text-slate-400">
        <BrainCircuit className="h-16 w-16 mb-4 text-slate-600" />
        <h2 className="text-xl font-semibold text-slate-300">No Asset Selected</h2>
        <p>Please select an equipment asset from the sidebar to view its predictive health matrix.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100 flex items-center gap-3">
            <BrainCircuit className="h-8 w-8 text-purple-400" />
            Predictive Analytics
          </h1>
          <p className="text-slate-400 mt-1">Ensemble ML predictions and SHAP feature explainability.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6 flex flex-col items-center text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
          <h3 className="text-lg font-semibold text-red-200">Analysis Failed</h3>
          <p className="text-red-300/80 mt-2">{error}</p>
        </div>
      ) : explanation ? (
        <>
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 flex items-center justify-between">
              <div>
                <p className="text-slate-400 font-medium">Failure Probability (7-Day)</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className={`text-4xl font-bold ${explanation.failure_probability > 0.5 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {(explanation.failure_probability * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className={`p-4 rounded-full ${explanation.failure_probability > 0.5 ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                <Activity className="h-8 w-8" />
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 flex items-center justify-between">
              <div>
                <p className="text-slate-400 font-medium">Remaining Useful Life (RUL)</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className={`text-4xl font-bold ${explanation.rul_days < 7 ? 'text-orange-400' : 'text-blue-400'}`}>
                    {explanation.rul_days.toFixed(1)} <span className="text-xl text-slate-500 font-normal">days</span>
                  </span>
                </div>
              </div>
              <div className={`p-4 rounded-full ${explanation.rul_days < 7 ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
                <TrendingDown className="h-8 w-8" />
              </div>
            </div>
          </div>

          {/* Explainability Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left: SHAP Chart */}
            <div className="lg:col-span-2 bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold text-slate-200 mb-6">Local Feature Contributions (SHAP)</h3>
              <div className="h-[400px]">
                <SHAPWaterfallChart 
                  baseValue={explanation.base_value}
                  contributions={explanation.contributions}
                />
              </div>
            </div>

            {/* Right: Natural Language Explanation */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 flex flex-col">
              <h3 className="text-lg font-semibold text-slate-200 mb-4">AI Analysis</h3>
              <div className="flex-1 bg-slate-900/50 rounded-lg p-5 border border-slate-700/50 leading-relaxed text-slate-300">
                {explanation.natural_language_explanation}
              </div>
              <div className="mt-6">
                <button className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium transition-colors">
                  Send to Copilot for RCA
                </button>
              </div>
            </div>

          </div>
        </>
      ) : null}
    </div>
  );
};
