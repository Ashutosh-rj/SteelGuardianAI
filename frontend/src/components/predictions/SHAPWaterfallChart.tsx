import React, { useState } from "react";
import { Box, Button, Card, CardContent, Tooltip, Typography, useTheme } from "@mui/material";
import type { SHAPContribution } from "@/types";

interface Props {
  contributions: SHAPContribution[];
  baseValue: number;
  predictedValue: number;
}

export default function SHAPWaterfallChart({ contributions, baseValue, predictedValue }: Props) {
  const theme = useTheme();
  const [showAll, setShowAll] = useState(false);

  const sorted = [...contributions].sort((a, b) => Math.abs(b.shapValue) - Math.abs(a.shapValue));
  const displayed = showAll ? sorted : sorted.slice(0, 5);
  const maxAbsShap = Math.max(...sorted.map((c) => Math.abs(c.shapValue)), 0.01);
  const barWidth = 300;
  const barHeight = 28;
  const labelWidth = 140;
  const valueWidth = 80;
  const totalWidth = labelWidth + barWidth + valueWidth + 40;
  const rowHeight = barHeight + 8;
  const svgHeight = (displayed.length + 2) * rowHeight + 20;

  let cumulative = baseValue;

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 2 }}>
          SHAP Feature Contributions
        </Typography>

        <Box sx={{ overflowX: "auto" }}>
          <svg width={totalWidth} height={svgHeight} style={{ display: "block" }}>
            {/* Base value */}
            <text x={labelWidth - 4} y={22} textAnchor="end" fill={theme.palette.text.secondary} fontSize={12} fontFamily="Inter">
              Base value
            </text>
            <text x={labelWidth + barWidth / 2} y={22} textAnchor="middle" fill={theme.palette.text.primary} fontSize={13} fontWeight={600} fontFamily="Inter">
              {baseValue.toFixed(3)}
            </text>

            {/* Feature bars */}
            {displayed.map((c, idx) => {
              const y = (idx + 1) * rowHeight + 10;
              const isRisk = c.direction === "risk";
              const barColor = isRisk ? "#FF5252" : "#00D4FF";
              const normalizedWidth = (Math.abs(c.shapValue) / maxAbsShap) * (barWidth * 0.8);
              const barX = isRisk ? labelWidth + barWidth / 2 : labelWidth + barWidth / 2 - normalizedWidth;

              cumulative += c.shapValue;

              return (
                <g key={c.featureName}>
                  {/* Feature label */}
                  <text x={labelWidth - 4} y={y + barHeight / 2 + 4} textAnchor="end" fill={theme.palette.text.secondary} fontSize={11} fontFamily="Inter">
                    {c.displayName.length > 18 ? c.displayName.slice(0, 18) + "…" : c.displayName}
                  </text>
                  {/* Bar */}
                  <rect
                    x={barX} y={y} width={normalizedWidth} height={barHeight}
                    rx={4} fill={barColor} opacity={0.8}
                    style={{ transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)" }}
                  >
                    <title>{`${c.displayName}: ${c.shapValue > 0 ? "+" : ""}${c.shapValue.toFixed(4)}`}</title>
                  </rect>
                  {/* SHAP value */}
                  <text
                    x={isRisk ? barX + normalizedWidth + 6 : barX - 6}
                    y={y + barHeight / 2 + 4}
                    textAnchor={isRisk ? "start" : "end"}
                    fill={barColor}
                    fontSize={11} fontWeight={600} fontFamily="Inter"
                  >
                    {c.shapValue > 0 ? "+" : ""}{c.shapValue.toFixed(3)}
                  </text>
                  {/* Feature value */}
                  <text
                    x={labelWidth + barWidth + 16}
                    y={y + barHeight / 2 + 4}
                    textAnchor="start"
                    fill={theme.palette.text.secondary}
                    fontSize={10} fontFamily="Inter"
                  >
                    = {c.featureValue.toFixed(2)}
                  </text>
                  {/* Connector line */}
                  {idx < displayed.length - 1 && (
                    <line
                      x1={labelWidth + barWidth / 2} y1={y + barHeight}
                      x2={labelWidth + barWidth / 2} y2={y + rowHeight}
                      stroke="rgba(255,255,255,0.06)" strokeWidth={1} strokeDasharray="3 3"
                    />
                  )}
                </g>
              );
            })}

            {/* Predicted value */}
            <text
              x={labelWidth - 4}
              y={(displayed.length + 1) * rowHeight + 22}
              textAnchor="end" fill={theme.palette.primary.main} fontSize={12} fontWeight={700} fontFamily="Inter"
            >
              Predicted
            </text>
            <text
              x={labelWidth + barWidth / 2}
              y={(displayed.length + 1) * rowHeight + 22}
              textAnchor="middle" fill={theme.palette.primary.main} fontSize={14} fontWeight={800} fontFamily="Inter"
            >
              {predictedValue.toFixed(3)}
            </text>
          </svg>
        </Box>

        {sorted.length > 5 && (
          <Button size="small" onClick={() => setShowAll(!showAll)} sx={{ mt: 1 }}>
            {showAll ? "Show Top 5" : `Show All (${sorted.length})`}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
