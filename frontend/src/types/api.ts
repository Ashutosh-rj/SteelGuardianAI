/**
 * Core TypeScript definitions mapping exactly to the FastAPI Pydantic models.
 */

export interface Equipment {
  id: string;
  name: string;
  type: string;
  location: string;
  specs_json: Record<string, any>;
  status: 'active' | 'maintenance' | 'offline';
  install_date: string;
  created_at: string;
}

export interface SensorReading {
  id: string;
  equipment_id: string;
  timestamp: string;
  temperature: number;
  vibration: number;
  pressure: number;
  rpm: number;
  current: number;
  power_kw: number;
  health_score?: number;
}

export interface Alert {
  id: string;
  equipment_id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  type: string;
  message: string;
  agent_data_json: Record<string, any>;
  triggered_at: string;
  acknowledged_at?: string;
  resolved_at?: string;
}

export interface MaintenancePlan {
  id: string;
  equipment_id: string;
  tasks_json: Array<{ action: string; cost: number; downtime: number }>;
  resources_json: Record<string, any>;
  schedule_json: { proposed_date: string };
  estimated_duration_hours: number;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
}

export interface Recommendation {
  id: string;
  equipment_id: string;
  agent_run_id: string;
  priority: string;
  action: string;
  rationale: string;
  estimated_cost: number;
  estimated_downtime_hours: number;
  status: 'pending' | 'resolved' | 'rejected';
  created_at: string;
}

// --- Agent & RAG Types ---

export interface ExplainabilityResponse {
  equipment_id: string;
  failure_probability: number;
  rul_days: number;
  base_value: number;
  contributions: Array<{ feature: string; value: number }>;
  natural_language_explanation: string;
}

// Represents the Server-Sent Event payload from the LangGraph Chat router
export interface GraphStreamEvent {
  node: string;
  phase: string;
  final_recommendation?: string;
  error?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
  graphPhase?: string;
}
