export interface Equipment { id: string; name: string; type: string; location: string; installDate: string; specsJson: Record<string, unknown>; status: "active" | "inactive" | "maintenance" | "decommissioned"; createdAt: string; }
export interface SensorReading { id: string; equipmentId: string; timestamp: string; temperature: number; vibration: number; pressure: number; rpm: number; current: number; powerKw: number; healthScore: number | null; }
export interface MaintenanceLog { id: string; equipmentId: string; date: string; type: "preventive" | "corrective" | "predictive" | "emergency"; technician: string; description: string; partsReplaced: string[]; costUsd: number; durationHours: number; }
export interface Alert { id: string; equipmentId: string; severity: "critical" | "high" | "medium" | "low" | "info"; type: string; message: string; triggeredAt: string; acknowledgedAt: string | null; resolvedAt: string | null; agentDataJson: Record<string, unknown>; }
export interface Recommendation { id: string; equipmentId: string; agentRunId: string; priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"; action: string; rationale: string; estimatedCost: number; estimatedDowntimeHours: number; createdAt: string; status: "pending" | "approved" | "rejected" | "completed" | "expired"; engineerFeedback: string | null; }
export interface Feedback { id: string; recommendationId: string; engineerId: string; rating: number; comment: string | null; outcome: "effective" | "partially_effective" | "ineffective" | "pending"; createdAt: string; }
export interface User { id: string; email: string; name: string; role: "admin" | "manager" | "engineer" | "viewer"; department: string; createdAt: string; lastLogin: string | null; }
export interface MaintenancePlan { id: string; equipmentId: string; tasksJson: TaskItem[]; resourcesJson: Record<string, unknown>; scheduleJson: Record<string, unknown>; estimatedDurationHours: number; status: "draft" | "approved" | "in_progress" | "completed" | "cancelled"; createdAt: string; }
export interface TaskItem { id: string; name: string; description: string; completed: boolean; durationHours: number; }
export interface AnalysisResult { equipmentId: string; healthScore: number; failureProbability24h: number; failureProbability7d: number; rulDays: number; rulLowerBound: number; rulUpperBound: number; anomalyCount: number; rootCauses: RootCauseItem[]; topRootCause: string; safetyRiskLevel: string; estimatedCostUsd: number; recommendations: Recommendation[]; shapContributions: SHAPContribution[]; modelPredictions: ModelPrediction[]; knowledgeSources: KnowledgeSource[]; agentPhases: AgentPhase[]; decisionFactors: DecisionFactor[]; finalRecommendation: string; currentPhase: string; errorState: string | null; durationSeconds: number; }
export interface RootCauseItem { cause: string; description: string; probability: number; correctiveAction: string; sopTitle: string; }
export interface SHAPContribution { featureName: string; displayName: string; shapValue: number; featureValue: number; direction: "risk" | "protective"; }
export interface ModelPrediction { name: string; prediction: number; lower: number; upper: number; }
export interface KnowledgeSource { title: string; content: string; relevanceScore: number; source: "sop" | "manual" | "history"; }
export interface AgentPhase { name: string; status: "completed" | "active" | "pending" | "error"; duration: number; inputSummary: string; outputSummary: string; }
export interface DecisionFactor { name: string; weight: number; value: number; contribution: number; }
export interface ChatMessage { id: string; role: "user" | "assistant" | "agent_step"; content: string; timestamp: string; agentName?: string; }
export interface AgentProgress { node: string; phase: string; timestamp: string; equipmentId: string; }
export interface WebSocketMessage { type: "alert" | "sensor_update" | "agent_progress" | "chat_stream" | "notification"; data: Record<string, unknown>; timestamp: string; }
export interface ApiResponse<T> { data: T; status: number; message: string; }
export interface PaginatedResponse<T> { data: T[]; total: number; offset: number; limit: number; }
export interface KPIData { label: string; value: number; unit: string; trend: number; trendDirection: "up" | "down" | "flat"; icon: string; }
export interface Notification { id: string; message: string; severity: "error" | "warning" | "info" | "success"; timestamp: string; }
export interface GanttTask { id: string; name: string; startDay: number; durationDays: number; color: string; dependencies: string[]; }
export interface SparePartItem { name: string; quantity: number; available: boolean; unit: string; category: string; }
export interface AnomalyEvent { timestamp: string; sensorId: string; sensorName: string; value: number; severity: "critical" | "warning"; deviationScore: number; }
export type TimeRange = "1H" | "6H" | "24H" | "7D" | "30D" | "custom";
export type TimeRangeValue = { preset: TimeRange; start?: string; end?: string; };
