import React from "react";
import { Card, CardContent, Typography, useTheme } from "@mui/material";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DecisionFactor } from "@/types";

interface Props {
  factors: DecisionFactor[];
}

export default function DecisionFactorChart({ factors }: Props) {
  const theme = useTheme();
  const sorted = [...factors].sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  const chartData = sorted.map((f) => ({
    name: f.name,
    contribution: Number((f.contribution * 100).toFixed(1)),
    weight: f.weight,
    fill: f.contribution > 0 ? theme.palette.success.main : theme.palette.error.main,
  }));

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 2 }}>
          Decision Factors
        </Typography>

        <ResponsiveContainer width="100%" height={sorted.length * 42 + 40}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
            <XAxis type="number" stroke={theme.palette.text.secondary} fontSize={11} tick={{ fill: theme.palette.text.secondary }}
              tickFormatter={(v: number) => `${v}%`}
            />
            <YAxis type="category" dataKey="name" stroke={theme.palette.text.secondary} fontSize={11}
              tick={{ fill: theme.palette.text.secondary }} width={75}
            />
            <Tooltip
              contentStyle={{
                background: "rgba(15,23,42,0.95)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8,
                fontSize: "0.78rem",
              }}
              formatter={(v: number) => [`${v}%`, "Contribution"]}
            />
            <Bar dataKey="contribution" radius={[0, 4, 4, 0]} animationDuration={800}>
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.fill} opacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
