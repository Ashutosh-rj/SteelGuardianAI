import React from "react";
import { Box, Card, CardContent, Tooltip, Typography, useTheme } from "@mui/material";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Cell, ReferenceLine } from "recharts";
import type { GanttTask } from "@/types";

interface Props {
  tasks: GanttTask[];
}

export default function GanttChart({ tasks }: Props) {
  const theme = useTheme();
  const today = 5; /* day offset from start for "today" line */

  const chartData = tasks.map((t) => ({
    name: t.name,
    start: t.startDay,
    duration: t.durationDays,
    color: t.color,
    fill: [t.startDay, t.durationDays],
  }));

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 2 }}>
          Schedule Timeline
        </Typography>

        <Box sx={{ overflowX: "auto" }}>
          <svg width={Math.max(600, tasks.length * 100)} height={tasks.length * 38 + 50}>
            {/* Grid lines */}
            {Array.from({ length: 30 }).map((_, d) => (
              <line key={d} x1={120 + d * 18} y1={20} x2={120 + d * 18} y2={tasks.length * 38 + 20}
                stroke="rgba(255,255,255,0.03)" strokeWidth={1}
              />
            ))}

            {/* Day labels */}
            {[0, 5, 10, 15, 20, 25].map((d) => (
              <text key={d} x={120 + d * 18} y={14} textAnchor="middle" fill={theme.palette.text.secondary} fontSize={9} fontFamily="Inter">
                Day {d}
              </text>
            ))}

            {/* Today line */}
            <line x1={120 + today * 18} y1={20} x2={120 + today * 18} y2={tasks.length * 38 + 20}
              stroke={theme.palette.error.main} strokeWidth={2} strokeDasharray="4 4"
            />
            <text x={120 + today * 18} y={tasks.length * 38 + 36} textAnchor="middle" fill={theme.palette.error.main} fontSize={9} fontFamily="Inter">
              Today
            </text>

            {/* Task bars */}
            {tasks.map((task, idx) => {
              const y = idx * 38 + 24;
              const x = 120 + task.startDay * 18;
              const w = task.durationDays * 18;

              return (
                <g key={task.id}>
                  {/* Label */}
                  <text x={116} y={y + 14} textAnchor="end" fill={theme.palette.text.secondary} fontSize={11} fontFamily="Inter">
                    {task.name.length > 14 ? task.name.slice(0, 14) + "…" : task.name}
                  </text>
                  {/* Bar */}
                  <rect x={x} y={y} width={w} height={22} rx={4} fill={task.color} opacity={0.8}
                    style={{ transition: "width 0.5s ease" }}
                  >
                    <title>{`${task.name}: Day ${task.startDay} – ${task.startDay + task.durationDays} (${task.durationDays}d)`}</title>
                  </rect>
                  {/* Duration label */}
                  {w > 30 && (
                    <text x={x + w / 2} y={y + 15} textAnchor="middle" fill="#fff" fontSize={9} fontWeight={600} fontFamily="Inter">
                      {task.durationDays}d
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </Box>
      </CardContent>
    </Card>
  );
}
