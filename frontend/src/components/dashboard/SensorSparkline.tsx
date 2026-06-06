import React from "react";
import { Box, Card, CardContent, Typography, useTheme } from "@mui/material";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

interface DataPoint { timestamp: string; value: number; }

interface Props {
  sensorName: string;
  data: DataPoint[];
  unit: string;
  color: string;
  trend: "up" | "down" | "flat";
}

export default function SensorSparkline({ sensorName, data, unit, color, trend }: Props) {
  const theme = useTheme();
  const latest = data.length > 0 ? data[data.length - 1].value : 0;
  const chartData = data.map((d) => ({ v: d.value }));

  return (
    <Card sx={{ minWidth: 0 }}>
      <CardContent sx={{ p: 1.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: 0.5 }}>
            {sensorName}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 700, color, fontSize: "0.85rem" }}>
            {latest.toFixed(1)}{unit}
          </Typography>
        </Box>
        <Box sx={{ height: 50 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id={`grad-${sensorName}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#grad-${sensorName})`} dot={false} animationDuration={600} />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
}
