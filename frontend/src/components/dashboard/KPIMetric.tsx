import React from "react";
import { Box, Card, CardContent, Typography, useTheme } from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingFlatIcon from "@mui/icons-material/TrendingFlat";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import FavoriteIcon from "@mui/icons-material/Favorite";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import TaskAltIcon from "@mui/icons-material/TaskAlt";

interface Props {
  label: string;
  value: number;
  unit: string;
  trend: number;
  trendDirection: "up" | "down" | "flat";
  icon: string;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  equipment: <PrecisionManufacturingIcon sx={{ fontSize: 28 }} />,
  health: <FavoriteIcon sx={{ fontSize: 28 }} />,
  alerts: <WarningAmberIcon sx={{ fontSize: 28 }} />,
  recommendations: <TaskAltIcon sx={{ fontSize: 28 }} />,
};

const TREND_ICONS = {
  up: <TrendingUpIcon sx={{ fontSize: 16 }} />,
  down: <TrendingDownIcon sx={{ fontSize: 16 }} />,
  flat: <TrendingFlatIcon sx={{ fontSize: 16 }} />,
};

export default function KPIMetric({ label, value, unit, trend, trendDirection, icon }: Props) {
  const theme = useTheme();
  const trendColor = trendDirection === "up" ? theme.palette.success.main : trendDirection === "down" ? theme.palette.error.main : theme.palette.text.secondary;

  return (
    <Card sx={{ position: "relative", overflow: "hidden" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
          <Box sx={{
            width: 48, height: 48, borderRadius: 2.5,
            background: "linear-gradient(135deg, rgba(0,212,255,0.15) 0%, rgba(124,77,255,0.15) 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "primary.main",
          }}>
            {ICON_MAP[icon] ?? ICON_MAP.equipment}
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.3, color: trendColor }}>
            {TREND_ICONS[trendDirection]}
            <Typography variant="caption" sx={{ fontWeight: 600, fontSize: "0.7rem" }}>
              {trend > 0 ? "+" : ""}{trend}%
            </Typography>
          </Box>
        </Box>
        <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.1, mb: 0.3 }}>
          {typeof value === "number" && value % 1 !== 0 ? value.toFixed(1) : value}
          <Typography component="span" variant="body2" sx={{ color: "text.secondary", ml: 0.5, fontWeight: 400 }}>
            {unit}
          </Typography>
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
          {label}
        </Typography>
      </CardContent>
      <Box sx={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: 3,
        background: "linear-gradient(90deg, #00D4FF, #7C4DFF)",
        opacity: 0.6,
      }} />
    </Card>
  );
}
