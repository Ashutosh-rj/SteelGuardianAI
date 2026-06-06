import React from "react";
import { Box, Card, CardContent, Chip, Typography, useTheme } from "@mui/material";
import type { ModelPrediction } from "@/types";

interface Props {
  models: ModelPrediction[];
}

const MODEL_COLORS: Record<string, string> = {
  XGBoost: "#FF5252",
  LightGBM: "#69F0AE",
  TabPFN: "#FFB74D",
  Ensemble: "#00D4FF",
};

export default function ConfidenceInterval({ models }: Props) {
  const theme = useTheme();
  const maxUpper = Math.max(...models.map((m) => m.upper), 1);
  const chartWidth = 400;
  const rowH = 44;
  const leftPad = 100;
  const rightPad = 40;
  const areaWidth = chartWidth - leftPad - rightPad;
  const svgH = models.length * rowH + 30;

  const predsOverlap = models.length > 1;
  const ranges = models.map((m) => [m.lower, m.upper]);
  const overlapStart = Math.max(...ranges.map((r) => r[0]));
  const overlapEnd = Math.min(...ranges.map((r) => r[1]));
  const agree = overlapStart < overlapEnd;

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem" }}>
            Model Predictions
          </Typography>
          <Chip
            label={agree ? "Models Agree" : "Models Disagree"}
            size="small"
            sx={{
              bgcolor: agree ? "rgba(105,240,174,0.12)" : "rgba(255,183,77,0.12)",
              color: agree ? "success.main" : "warning.main",
              fontWeight: 600,
              fontSize: "0.7rem",
            }}
          />
        </Box>

        <Box sx={{ overflowX: "auto" }}>
          <svg width={chartWidth} height={svgH}>
            {models.map((m, idx) => {
              const y = idx * rowH + 15;
              const color = MODEL_COLORS[m.name] ?? theme.palette.primary.main;
              const isEnsemble = m.name === "Ensemble";
              const x1 = leftPad + (m.lower / maxUpper) * areaWidth;
              const x2 = leftPad + (m.upper / maxUpper) * areaWidth;
              const xPt = leftPad + (m.prediction / maxUpper) * areaWidth;

              return (
                <g key={m.name}>
                  {/* Label */}
                  <text x={leftPad - 8} y={y + 5} textAnchor="end" fill={color} fontSize={12}
                    fontWeight={isEnsemble ? 700 : 400} fontFamily="Inter">
                    {m.name}
                  </text>
                  {/* CI line */}
                  <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth={isEnsemble ? 3 : 2}
                    opacity={isEnsemble ? 1 : 0.7} />
                  {/* Caps */}
                  <line x1={x1} y1={y - 6} x2={x1} y2={y + 6} stroke={color} strokeWidth={2} />
                  <line x1={x2} y1={y - 6} x2={x2} y2={y + 6} stroke={color} strokeWidth={2} />
                  {/* Point estimate */}
                  <circle cx={xPt} cy={y} r={isEnsemble ? 6 : 4} fill={color}
                    style={isEnsemble ? { filter: `drop-shadow(0 0 6px ${color}88)` } : {}} />
                  {/* Value */}
                  <text x={x2 + 8} y={y + 4} fill={theme.palette.text.secondary} fontSize={10} fontFamily="Inter">
                    {(m.prediction * 100).toFixed(1)}%
                  </text>
                </g>
              );
            })}
          </svg>
        </Box>
      </CardContent>
    </Card>
  );
}
