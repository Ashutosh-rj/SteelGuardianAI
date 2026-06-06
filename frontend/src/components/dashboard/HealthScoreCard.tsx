import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Chip, Typography, useTheme } from "@mui/material";

interface Props {
  equipmentId: string;
  equipmentName: string;
  healthScore: number;
  status: string;
  lastUpdated: string;
}

export default function HealthScoreCard({ equipmentId, equipmentName, healthScore, status, lastUpdated }: Props) {
  const theme = useTheme();
  const [animScore, setAnimScore] = useState(0);

  useEffect(() => {
    let frame: number;
    const dur = 1000;
    const start = performance.now();
    const go = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setAnimScore(eased * healthScore);
      if (p < 1) frame = requestAnimationFrame(go);
    };
    frame = requestAnimationFrame(go);
    return () => cancelAnimationFrame(frame);
  }, [healthScore]);

  const getColor = (v: number) => v >= 80 ? theme.palette.success.main : v >= 50 ? theme.palette.warning.main : theme.palette.error.main;
  const color = getColor(healthScore);
  const r = 36;
  const c = 2 * Math.PI * r;
  const offset = c - (animScore / 100) * c;

  const STATUS_COLORS: Record<string, string> = {
    active: theme.palette.success.main,
    maintenance: theme.palette.warning.main,
    inactive: theme.palette.text.secondary,
    decommissioned: theme.palette.error.main,
  };

  return (
    <Card sx={{ cursor: "pointer" }}>
      <CardContent sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
        <Box sx={{ position: "relative", width: 80, height: 80, flexShrink: 0 }}>
          <svg width={80} height={80} viewBox="0 0 80 80">
            <circle cx={40} cy={40} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={6} />
            <circle cx={40} cy={40} r={r} fill="none" stroke={color} strokeWidth={6}
              strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
              transform="rotate(-90 40 40)"
              style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 4px ${color}66)` }}
            />
          </svg>
          <Box sx={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color, lineHeight: 1, fontSize: "1.1rem" }}>
              {Math.round(animScore)}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.3 }} noWrap>
            {equipmentName}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.3 }}>
            <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: STATUS_COLORS[status] ?? theme.palette.info.main }} />
            <Typography variant="caption" sx={{ textTransform: "capitalize", color: "text.secondary" }}>{status}</Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem" }}>{lastUpdated}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
