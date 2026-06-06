import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Chip, Typography, useTheme } from "@mui/material";

interface Props {
  estimatedDays: number;
  lowerBound: number;
  upperBound: number;
  confidence: number;
}

export default function RULCountdown({ estimatedDays, lowerBound, upperBound, confidence }: Props) {
  const theme = useTheme();
  const [animDays, setAnimDays] = useState(0);

  useEffect(() => {
    let frame: number;
    const dur = 1500;
    const start = performance.now();
    const go = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setAnimDays(eased * estimatedDays);
      if (p < 1) frame = requestAnimationFrame(go);
    };
    frame = requestAnimationFrame(go);
    return () => cancelAnimationFrame(frame);
  }, [estimatedDays]);

  const color = estimatedDays < 7 ? theme.palette.error.main : estimatedDays < 30 ? "#FF9800" : estimatedDays < 90 ? theme.palette.warning.main : theme.palette.success.main;
  const progress = Math.min(estimatedDays / 365, 1);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - progress * circumference;

  return (
    <Card>
      <CardContent sx={{ p: 3, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 2 }}>
          Remaining Useful Life
        </Typography>

        <Box sx={{ position: "relative", width: 160, height: 160, mb: 2 }}>
          <svg width={160} height={160} viewBox="0 0 160 160">
            <circle cx={80} cy={80} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10} />
            <circle
              cx={80} cy={80} r={radius} fill="none" stroke={color} strokeWidth={10}
              strokeDasharray={circumference} strokeDashoffset={offset}
              strokeLinecap="round" transform="rotate(-90 80 80)"
              style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 6px ${color}66)` }}
            />
          </svg>
          <Box sx={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <Typography variant="h3" sx={{ fontWeight: 800, color, lineHeight: 1 }}>
              {Math.round(animDays)}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 600 }}>DAYS</Typography>
          </Box>
        </Box>

        {estimatedDays < 7 && (
          <Chip label="URGENT" color="error" size="small"
            sx={{ fontWeight: 800, animation: "pulse 1.5s infinite", mb: 1 }}
          />
        )}

        <Box sx={{ width: "100%", px: 2 }}>
          {/* Prediction interval bar */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary" sx={{ minWidth: 50 }}>{Math.round(lowerBound)}d</Typography>
            <Box sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: "rgba(255,255,255,0.06)", position: "relative" }}>
              <Box
                sx={{
                  position: "absolute",
                  left: `${(lowerBound / 365) * 100}%`,
                  right: `${100 - (upperBound / 365) * 100}%`,
                  height: "100%",
                  borderRadius: 3,
                  bgcolor: `${color}44`,
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  left: `${(estimatedDays / 365) * 100}%`,
                  top: -3,
                  width: 12, height: 12, borderRadius: "50%", bgcolor: color,
                  transform: "translateX(-50%)",
                  boxShadow: `0 0 8px ${color}88`,
                }}
              />
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ minWidth: 50, textAlign: "right" }}>{Math.round(upperBound)}d</Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "center" }}>
            Confidence: {(confidence * 100).toFixed(0)}%
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
