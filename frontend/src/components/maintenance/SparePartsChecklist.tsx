import React from "react";
import { Box, Card, CardContent, Chip, LinearProgress, Typography, useTheme } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import type { SparePartItem } from "@/types";

interface Props {
  parts: SparePartItem[];
}

export default function SparePartsChecklist({ parts }: Props) {
  const theme = useTheme();
  const available = parts.filter((p) => p.available).length;
  const pct = parts.length > 0 ? (available / parts.length) * 100 : 100;

  const grouped = parts.reduce<Record<string, SparePartItem[]>>((acc, p) => {
    const cat = p.category || "Other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(p);
    return acc;
  }, {});

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 1 }}>
          Spare Parts
        </Typography>

        {/* Progress */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">{available}/{parts.length} available</Typography>
            <Typography variant="caption" sx={{ fontWeight: 600, color: pct === 100 ? "success.main" : "warning.main" }}>
              {pct.toFixed(0)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate" value={pct}
            sx={{
              height: 6, borderRadius: 3, bgcolor: "rgba(255,255,255,0.06)",
              "& .MuiLinearProgress-bar": { bgcolor: pct === 100 ? "success.main" : "warning.main", borderRadius: 3 },
            }}
          />
        </Box>

        {/* Grouped list */}
        {Object.entries(grouped).map(([category, items]) => (
          <Box key={category} sx={{ mb: 1.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, color: "text.secondary", fontSize: "0.65rem" }}>
              {category}
            </Typography>
            {items.map((part, idx) => (
              <Box key={idx} sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.5, pl: 1 }}>
                {part.available ? (
                  <CheckCircleIcon sx={{ fontSize: 16, color: "success.main" }} />
                ) : (
                  <WarningIcon sx={{ fontSize: 16, color: "warning.main" }} />
                )}
                <Typography variant="body2" sx={{ flex: 1, fontSize: "0.8rem" }}>{part.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {part.quantity} {part.unit}
                </Typography>
                {!part.available && (
                  <Chip label="Order" size="small" color="warning" variant="outlined"
                    sx={{ fontSize: "0.6rem", height: 18, cursor: "pointer" }}
                  />
                )}
              </Box>
            ))}
          </Box>
        ))}
      </CardContent>
    </Card>
  );
}
