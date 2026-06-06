import React, { useState } from "react";
import { Box, Card, CardContent, Chip, Typography, useTheme } from "@mui/material";
import {
  Brush, CartesianGrid, Legend, Line, LineChart, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { SensorReading } from "@/types";

interface Props {
  equipmentId: string;
  data: SensorReading[];
  timeRange: string;
}

const SERIES = [
  { key: "temperature", label: "Temperature (°C)", color: "#FF5252" },
  { key: "vibration", label: "Vibration (mm/s)", color: "#7C4DFF" },
  { key: "pressure", label: "Pressure (bar)", color: "#00D4FF" },
  { key: "rpm", label: "RPM", color: "#69F0AE" },
  { key: "current", label: "Current (A)", color: "#FFB74D" },
  { key: "powerKw", label: "Power (kW)", color: "#FF80AB" },
] as const;

export default function SensorChart({ equipmentId, data, timeRange }: Props) {
  const theme = useTheme();
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(new Set());

  const toggleSeries = (key: string) => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const chartData = data.map((r) => ({
    time: new Date(r.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    temperature: r.temperature,
    vibration: r.vibration,
    pressure: r.pressure,
    rpm: r.rpm,
    current: r.current,
    powerKw: r.powerKw,
  }));

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem" }}>
            Sensor Readings
          </Typography>
          <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
            {SERIES.map((s) => (
              <Chip
                key={s.key}
                label={s.label.split(" ")[0]}
                size="small"
                onClick={() => toggleSeries(s.key)}
                sx={{
                  bgcolor: hiddenSeries.has(s.key) ? "transparent" : `${s.color}22`,
                  color: hiddenSeries.has(s.key) ? "text.secondary" : s.color,
                  border: `1px solid ${hiddenSeries.has(s.key) ? "rgba(255,255,255,0.08)" : s.color}44`,
                  cursor: "pointer",
                  fontSize: "0.65rem",
                  height: 24,
                  fontWeight: 600,
                  textDecoration: hiddenSeries.has(s.key) ? "line-through" : "none",
                }}
              />
            ))}
          </Box>
        </Box>

        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="time" stroke={theme.palette.text.secondary} fontSize={11} tick={{ fill: theme.palette.text.secondary }} />
            <YAxis stroke={theme.palette.text.secondary} fontSize={11} tick={{ fill: theme.palette.text.secondary }} />
            <Tooltip
              contentStyle={{
                background: "rgba(15,23,42,0.95)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8,
                fontSize: "0.78rem",
              }}
            />
            {SERIES.map((s) =>
              !hiddenSeries.has(s.key) ? (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={false}
                  animationDuration={800}
                  name={s.label}
                />
              ) : null
            )}
            <Brush
              dataKey="time"
              height={30}
              stroke={theme.palette.primary.main}
              fill="rgba(15,23,42,0.5)"
              travellerWidth={10}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
