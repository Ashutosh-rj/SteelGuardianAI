import React from "react";
import { Box, Card, CardContent, Chip, Typography, useTheme } from "@mui/material";
import ErrorIcon from "@mui/icons-material/Error";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import InfoIcon from "@mui/icons-material/Info";
import { formatDistanceToNow } from "date-fns";
import type { Alert } from "@/types";

interface Props {
  alerts: Alert[];
}

const SEVERITY_CONFIG: Record<string, { icon: React.ReactNode; color: string }> = {
  critical: { icon: <ErrorIcon sx={{ fontSize: 18 }} />, color: "#FF5252" },
  high: { icon: <ErrorIcon sx={{ fontSize: 18 }} />, color: "#FF9800" },
  medium: { icon: <WarningAmberIcon sx={{ fontSize: 18 }} />, color: "#FFB74D" },
  low: { icon: <InfoIcon sx={{ fontSize: 18 }} />, color: "#40C4FF" },
  info: { icon: <InfoIcon sx={{ fontSize: 18 }} />, color: "#69F0AE" },
};

export default function AlertTimeline({ alerts }: Props) {
  const theme = useTheme();
  const sorted = [...alerts].sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime()).slice(0, 15);

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem" }}>Live Alerts</Typography>
          <Chip label={`${alerts.filter((a) => !a.resolvedAt).length} active`} size="small" color="error" sx={{ fontWeight: 600, fontSize: "0.65rem", height: 22 }} />
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, maxHeight: 380, overflowY: "auto" }}>
          {sorted.map((alert) => {
            const cfg = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.info;
            const isResolved = Boolean(alert.resolvedAt);
            return (
              <Box key={alert.id} sx={{
                display: "flex", gap: 1.5, p: 1.5, borderRadius: 2, alignItems: "flex-start",
                bgcolor: isResolved ? "transparent" : `${cfg.color}06`,
                border: `1px solid ${isResolved ? "transparent" : `${cfg.color}18`}`,
                opacity: isResolved ? 0.5 : 1,
                transition: "all 0.2s", "&:hover": { bgcolor: `${cfg.color}08` },
              }}>
                <Box sx={{ color: cfg.color, mt: 0.2 }}>{cfg.icon}</Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500, fontSize: "0.8rem", lineHeight: 1.4 }}>{alert.message}</Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
                    <Chip label={alert.severity} size="small" sx={{ bgcolor: `${cfg.color}22`, color: cfg.color, height: 18, fontSize: "0.6rem", fontWeight: 700 }} />
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem" }}>
                      {formatDistanceToNow(new Date(alert.triggeredAt), { addSuffix: true })}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            );
          })}
          {sorted.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", py: 4 }}>No alerts</Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
