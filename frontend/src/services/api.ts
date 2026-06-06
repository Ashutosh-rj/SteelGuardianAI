import type { Alert, Equipment, MaintenancePlan, ExplainabilityResponse } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

/**
 * Custom error class for API failures
 */
class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

/**
 * Generic fetch wrapper with error handling
 */
async function fetcher<T>(endpoint: string, options?: RequestInit): Promise<T> {
  // In a real app, inject JWT auth headers here
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    let errorMsg = 'An unexpected error occurred';
    try {
      const errorData = await response.json();
      errorMsg = errorData.detail || errorMsg;
    } catch {
      // Ignore JSON parse errors for non-JSON error responses
    }
    throw new APIError(response.status, errorMsg);
  }

  return response.json();
}

// --- Equipment ---

export async function fetchEquipmentList(): Promise<Equipment[]> {
  return fetcher<Equipment[]>('/equipment/');
}

// --- Alerts ---

export async function fetchActiveAlerts(equipmentId?: string): Promise<Alert[]> {
  const query = equipmentId ? `?equipment_id=${equipmentId}` : '';
  return fetcher<Alert[]>(`/alerts/${query}`);
}

// --- Maintenance ---

export async function fetchMaintenancePlans(): Promise<MaintenancePlan[]> {
  return fetcher<MaintenancePlan[]>('/maintenance/plans');
}

// --- Machine Learning ---

export async function fetchModelExplanation(payload: { equipment_id: string, sensor_values: Record<string, number> }): Promise<ExplainabilityResponse> {
  return fetcher<ExplainabilityResponse>('/ml/explain', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}
