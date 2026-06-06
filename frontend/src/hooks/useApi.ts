import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import type { Alert, AnalysisResult, ChatMessage, Equipment, Feedback, MaintenanceLog, MaintenancePlan, Recommendation, SensorReading } from "@/types";

const api = axios.create({ baseURL: "/api" });

export function useEquipmentList(params?: { type?: string; status?: string }) {
  return useQuery<Equipment[]>({ queryKey: ["equipment", params], queryFn: async () => { const { data } = await api.get<Equipment[]>("/equipment", { params }); return data; }, staleTime: 30000 });
}
export function useEquipment(id: string | null) {
  return useQuery<Equipment>({ queryKey: ["equipment", id], queryFn: async () => { const { data } = await api.get<Equipment>(`/equipment/${id}`); return data; }, enabled: Boolean(id) });
}
export function useSensorReadings(equipmentId: string | null, params?: { start?: string; end?: string; limit?: number }) {
  return useQuery<SensorReading[]>({ queryKey: ["sensors", equipmentId, params], queryFn: async () => { const { data } = await api.get<SensorReading[]>(`/equipment/${equipmentId}/sensors`, { params }); return data; }, enabled: Boolean(equipmentId), refetchInterval: 30000 });
}
export function useAlerts(params?: { severity?: string; resolved?: boolean }) {
  return useQuery<Alert[]>({ queryKey: ["alerts", params], queryFn: async () => { const { data } = await api.get<Alert[]>("/alerts", { params }); return data; }, refetchInterval: 15000 });
}
export function useAcknowledgeAlert() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (alertId: string) => { const { data } = await api.post(`/alerts/${alertId}/acknowledge`); return data; }, onSuccess: () => { qc.invalidateQueries({ queryKey: ["alerts"] }); } });
}
export function useRecommendations(equipmentId?: string | null) {
  return useQuery<Recommendation[]>({ queryKey: ["recommendations", equipmentId], queryFn: async () => { const params = equipmentId ? { equipment_id: equipmentId } : {}; const { data } = await api.get<Recommendation[]>("/recommendations", { params }); return data; } });
}
export function useMaintenanceLogs(equipmentId?: string | null) {
  return useQuery<MaintenanceLog[]>({ queryKey: ["maintenance", equipmentId], queryFn: async () => { const params = equipmentId ? { equipment_id: equipmentId } : {}; const { data } = await api.get<MaintenanceLog[]>("/maintenance", { params }); return data; } });
}
export function useMaintenancePlans(equipmentId?: string | null) {
  return useQuery<MaintenancePlan[]>({ queryKey: ["plans", equipmentId], queryFn: async () => { const params = equipmentId ? { equipment_id: equipmentId } : {}; const { data } = await api.get<MaintenancePlan[]>("/plans", { params }); return data; } });
}
export function useFeedback(recommendationId: string | null) {
  return useQuery<Feedback[]>({ queryKey: ["feedback", recommendationId], queryFn: async () => { const { data } = await api.get<Feedback[]>(`/feedback/${recommendationId}`); return data; }, enabled: Boolean(recommendationId) });
}
export function useSubmitFeedback() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (payload: { recommendationId: string; rating: number; comment: string; outcome: string }) => { const { data } = await api.post("/feedback", payload); return data; }, onSuccess: () => { qc.invalidateQueries({ queryKey: ["feedback"] }); qc.invalidateQueries({ queryKey: ["recommendations"] }); } });
}
export function useAnalysis() {
  return useMutation<AnalysisResult, Error, { equipmentId: string }>({ mutationFn: async ({ equipmentId }) => { const { data } = await api.post<AnalysisResult>("/analysis/run", { equipment_id: equipmentId }); return data; } });
}
export function useChatMessage() {
  return useMutation<ChatMessage, Error, { message: string; equipmentId?: string }>({ mutationFn: async (payload) => { const { data } = await api.post<ChatMessage>("/chat", payload); return data; } });
}
