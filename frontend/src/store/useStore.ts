import { create } from 'zustand';

interface Alert {
  id: string;
  severity: string;
  message: string;
  timestamp: string;
  resolvedAt?: string;
}

interface AppState {
  currentEquipmentId: string | null;
  setCurrentEquipmentId: (id: string | null) => void;
  
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  themeMode: "dark" | "light";
  toggleTheme: () => void;

  alerts: Alert[];
  addAlert: (alert: Alert) => void;

  notifications: any[];
  addNotification: (notification: any) => void;

  agentProgress: any;
  setAgentProgress: (progress: any) => void;
}

export const useStore = create<AppState>((set) => ({
  currentEquipmentId: null,
  setCurrentEquipmentId: (id) => set({ currentEquipmentId: id }),
  
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  themeMode: "dark",
  toggleTheme: () => set((state) => ({ themeMode: state.themeMode === "dark" ? "light" : "dark" })),

  alerts: [],
  addAlert: (alert) => set((state) => ({ alerts: [...state.alerts, alert] })),

  notifications: [],
  addNotification: (notification) => set((state) => ({ notifications: [...state.notifications, notification] })),

  agentProgress: null,
  setAgentProgress: (progress) => set({ agentProgress: progress }),
}));
