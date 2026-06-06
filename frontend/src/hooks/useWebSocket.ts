import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/store/useStore";
import type { WebSocketMessage } from "@/types";

interface UseWebSocketReturn {
  isConnected: boolean;
  lastMessage: WebSocketMessage | null;
  sendMessage: (data: Record<string, unknown>) => void;
  connectionStatus: "connecting" | "connected" | "disconnected" | "error";
}

export function useWebSocket(url: string): UseWebSocketReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<UseWebSocketReturn["connectionStatus"]>("disconnected");
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempt = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();
  const heartbeatTimer = useRef<ReturnType<typeof setInterval>>();
  const addAlert = useStore((s) => s.addAlert);
  const setAgentProgress = useStore((s) => s.setAgentProgress);
  const addNotification = useStore((s) => s.addNotification);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    setConnectionStatus("connecting");
    const ws = new WebSocket(url);
    wsRef.current = ws;
    ws.onopen = () => {
      setIsConnected(true);
      setConnectionStatus("connected");
      reconnectAttempt.current = 0;
      heartbeatTimer.current = setInterval(() => { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "ping" })); }, 30000);
    };
    ws.onmessage = (event) => {
      try {
        const msg: WebSocketMessage = JSON.parse(event.data);
        setLastMessage(msg);
        if (msg.type === "alert") addAlert(msg.data as never);
        else if (msg.type === "agent_progress") setAgentProgress(msg.data as never);
        else if (msg.type === "notification") addNotification({ id: crypto.randomUUID(), message: String(msg.data?.["message"] ?? ""), severity: (msg.data?.["severity"] as "info") ?? "info", timestamp: msg.timestamp });
      } catch { /* non-JSON heartbeat */ }
    };
    ws.onclose = () => {
      setIsConnected(false);
      setConnectionStatus("disconnected");
      if (heartbeatTimer.current) clearInterval(heartbeatTimer.current);
      const delay = Math.min(1000 * 2 ** reconnectAttempt.current, 30000);
      reconnectAttempt.current += 1;
      reconnectTimer.current = setTimeout(connect, delay);
    };
    ws.onerror = () => { setConnectionStatus("error"); ws.close(); };
  }, [url, addAlert, setAgentProgress, addNotification]);

  useEffect(() => { connect(); return () => { if (reconnectTimer.current) clearTimeout(reconnectTimer.current); if (heartbeatTimer.current) clearInterval(heartbeatTimer.current); wsRef.current?.close(); }; }, [connect]);
  const sendMessage = useCallback((data: Record<string, unknown>) => { if (wsRef.current?.readyState === WebSocket.OPEN) wsRef.current.send(JSON.stringify(data)); }, []);
  return { isConnected, lastMessage, sendMessage, connectionStatus };
}
