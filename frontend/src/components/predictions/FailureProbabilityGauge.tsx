import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Chip, Typography, useTheme } from "@mui/material";

interface Props {
  probability24h: number;
  probability7d: number;
  confidence: number;
}

function Gauge({ value, label, size = 180 }: { value: number; label: string; size?: number }) {
  const theme = useTheme();
  const [animVal, setAnimVal] = useState(0);

  useEffect(() => {
    let frame: number;
    const dur = 1200;
    const start = performance.now();
    const go = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      setAnimVal(p * value);
      if (p < 1) frame = requestAnimationFrame(go);
    };
    frame = requestAnimationFrame(go);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const getColor = (v: number) => v < 30 ? theme.palette.success.main : v < 60 ? theme.palette.warning.main : theme.palette.error.main;
  const color = getColor(value);
  const cx = size / 2;
  const cy = size / 2 + 10;
  const r = size / 2 - 16;
  const startAngle = Math.PI;
  const endAngle = 0;
  const sweep = startAngle - endAngle;
  const needleAngle = startAngle - (animVal / 100) * sweep;

  const arcPath = (start: number, end: number) => {
    const x1 = cx + r * Math.cos(start);
    const y1 = cy - r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy - r * Math.sin(end);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };

  const needleX = cx + (r - 10) * Math.cos(needleAngle);
  const needleY = cy - (r - 10) * Math.sin(needleAngle);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={size} height={size / 2 + 30} viewBox={`0 0 ${size} ${size / 2 + 30}`}>
        {/* Background arc */}
        <path d={arcPath(startAngle, endAngle)} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={12} strokeLinecap="round" />
        {/* Colored arc */}
        <path
          d={arcPath(startAngle, needleAngle)}
          fill="none" stroke={color} strokeWidth={12} strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color}66)` }}
        />
        {/* Needle */}
        <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke={color} strokeWidth={3} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={5} fill={color} />
        {/* Value */}
        <text x={cx} y={cy - 15} textAnchor="middle" fill={color} fontSize={28} fontWeight={800} fontFamily="Inter">
          {Math.round(animVal)}%
        </text>
      </svg>
      <Typography variant="subtitle2" sx={{ mt: -1, fontWeight: 600, fontSize: "0.85rem" }}>
        {label}
      </Typography>
    </Box>
  );
}

export default function FailureProbabilityGauge({ probability24h, probability7d, confidence }: Props) {
  const theme = useTheme();

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 2, textAlign: "center" }}>
          Failure Risk Assessment
        </Typography>
        <Box sx={{ display: "flex", justifyContent: "center", gap: 4, flexWrap: "wrap" }}>
          <Gauge value={probability24h} label="24-Hour Risk" />
          <Gauge value={probability7d} label="7-Day Risk" />
        </Box>
        <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
          <Chip
            label={`Confidence: ${(confidence * 100).toFixed(0)}%`}
            size="small"
            sx={{ bgcolor: "rgba(0,212,255,0.1)", color: "primary.main", fontWeight: 600 }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
