import React from 'react';

interface SHAPContribution {
  feature: string;
  value: number;
}

interface SHAPWaterfallChartProps {
  baseValue: number;
  contributions: SHAPContribution[];
}

export const SHAPWaterfallChart: React.FC<SHAPWaterfallChartProps> = ({ baseValue, contributions }) => {
  // Sort contributions by absolute magnitude to show the most impactful features first
  const sorted = [...contributions].sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  
  // Calculate running totals to build the waterfall steps
  let currentTotal = baseValue;
  const steps = sorted.map(c => {
    const start = currentTotal;
    currentTotal += c.value;
    return {
      feature: c.feature,
      value: c.value,
      start,
      end: currentTotal,
      isPositive: c.value > 0
    };
  });

  // Calculate scaling factors for the SVG
  const minVal = Math.min(baseValue, ...steps.map(s => Math.min(s.start, s.end)));
  const maxVal = Math.max(baseValue, ...steps.map(s => Math.max(s.start, s.end)));
  const range = maxVal - minVal;
  
  // If range is 0 (unlikely but possible), add padding to prevent division by zero
  const safeRange = range === 0 ? 1 : range;
  
  // Padding for the chart bounds
  const padding = safeRange * 0.1;
  const plotMin = minVal - padding;
  const plotMax = maxVal + padding;
  const plotRange = plotMax - plotMin;

  // X position converter (0 to 100%)
  const toX = (val: number) => ((val - plotMin) / plotRange) * 100;

  return (
    <div className="w-full h-full flex flex-col font-sans text-slate-200">
      
      {/* Chart Header */}
      <div className="flex justify-between text-xs text-slate-400 mb-2 border-b border-slate-700/50 pb-2">
        <span>Base Probability: {(baseValue * 100).toFixed(1)}%</span>
        <span>Final Prediction: {(currentTotal * 100).toFixed(1)}%</span>
      </div>

      {/* SVG Canvas */}
      <div className="flex-1 relative mt-4">
        
        {/* Zero / Base Line Grid Marker */}
        <div 
          className="absolute top-0 bottom-0 border-l border-dashed border-slate-600 z-0" 
          style={{ left: `${toX(baseValue)}%` }}
        >
          <span className="absolute -top-5 -translate-x-1/2 text-xs text-slate-500">Base</span>
        </div>

        {/* Waterfall Bars */}
        <div className="absolute inset-0 flex flex-col justify-around z-10">
          {steps.map((step, idx) => {
            const left = Math.min(toX(step.start), toX(step.end));
            const width = Math.abs(toX(step.end) - toX(step.start));
            const isRed = step.isPositive; // Positive SHAP means INCREASING failure risk -> RED
            
            return (
              <div key={idx} className="relative h-8 flex items-center group">
                {/* Feature Label (Left Aligned) */}
                <div className="absolute left-0 w-32 truncate text-xs text-slate-400 -translate-y-6">
                  {step.feature}
                </div>
                
                {/* The Bar */}
                <div 
                  className={`absolute h-4 rounded-sm shadow-sm transition-all duration-300
                    ${isRed ? 'bg-red-500/80 hover:bg-red-400' : 'bg-emerald-500/80 hover:bg-emerald-400'}
                  `}
                  style={{ 
                    left: `${left}%`, 
                    width: `${Math.max(width, 0.5)}%` // Ensure very small contributions are at least a sliver
                  }}
                >
                  {/* Tooltip on Hover */}
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 text-xs rounded px-2 py-1 whitespace-nowrap z-50 pointer-events-none transition-opacity">
                    {step.feature}: {step.value > 0 ? '+' : ''}{(step.value * 100).toFixed(2)}%
                  </div>
                </div>

                {/* Connecting connector line to next step */}
                {idx < steps.length - 1 && (
                  <div 
                    className="absolute h-10 border-l border-slate-600/50 -bottom-6"
                    style={{ left: `${toX(step.end)}%` }}
                  />
                )}
              </div>
            );
          })}
          
          {/* Final Total Bar */}
          <div className="relative h-8 flex items-center mt-4 border-t border-slate-700/50 pt-4">
            <div className="absolute left-0 w-32 truncate text-xs font-bold text-slate-200 -translate-y-6">
              Final Output
            </div>
            <div 
              className="absolute h-4 rounded-sm bg-purple-500/80"
              style={{ 
                left: `${toX(Math.min(0, currentTotal))}%`, 
                width: `${Math.abs(toX(currentTotal) - toX(0))}%` 
              }}
            />
          </div>
          
        </div>
      </div>
    </div>
  );
};
