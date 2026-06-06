import React from 'react';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

interface AgentProgressProps {
  currentPhase: string;
}

// Ordered list of expected agent execution phases matching the Python LangGraph nodes
const PHASES = [
  { id: 'initializing', label: 'Connecting to Copilot...' },
  { id: 'equipment_health_checked', label: 'Checking Health Vectors' },
  { id: 'failure_prediction_completed', label: 'Running ML Ensembles' },
  { id: 'knowledge_retrieved', label: 'Querying RAG Knowledge Base' },
  { id: 'root_causes_analyzed', label: 'Traversing Neo4j Graph' },
  { id: 'impact_assessed', label: 'Calculating Business Impact' },
  { id: 'maintenance_planned', label: 'Formulating Maintenance Plan' },
  { id: 'decision_made', label: 'Synthesizing Final Recommendation' },
];

export const AgentProgress: React.FC<AgentProgressProps> = ({ currentPhase }) => {
  if (currentPhase === 'error') {
    return (
      <div className="text-red-400 text-sm flex items-center gap-2">
        <Circle className="h-4 w-4 fill-current" />
        Agent execution failed. Please check backend logs.
      </div>
    );
  }

  // Find index of current phase to determine state of all phases
  const currentIndex = PHASES.findIndex(p => p.id === currentPhase);
  // If phase is not found, assume we are at the beginning (e.g., 'start' phase from backend)
  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div className="flex items-center gap-4 overflow-x-auto custom-scrollbar py-2">
      {PHASES.map((phase, index) => {
        const isCompleted = index < activeIndex;
        const isActive = index === activeIndex;
        const isPending = index > activeIndex;

        return (
          <div key={phase.id} className="flex items-center shrink-0">
            <div className={`flex items-center gap-2 text-sm ${
              isActive ? 'text-blue-400 font-medium' : 
              isCompleted ? 'text-emerald-500' : 
              'text-slate-500'
            }`}>
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : isActive ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
              {phase.label}
            </div>
            
            {/* Connector line */}
            {index < PHASES.length - 1 && (
              <div className={`h-[1px] w-8 mx-3 ${isCompleted ? 'bg-emerald-500/50' : 'bg-slate-700'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
};
