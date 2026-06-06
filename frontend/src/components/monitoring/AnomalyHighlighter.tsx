import React, { useState } from "react";
import { Box, Card, CardContent, Chip, Collapse, Typography, useTheme } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { AnomalyEvent } from "@/types";

interface Props {
  anomalies: AnomalyEvent[];
}

export default function AnomalyHighlighter({ anomalies }: Props) {
  const theme = useTheme();
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  if (anomalies.length === 0) {
    return (
      <Card>
        <CardContent sx={{ textAlign: "center", py: 4 }}>
          <CheckCircleOutlineIcon sx={{ fontSize: 40, color: "success.main", mb: 1 }} />
          <Typography variant="body2" color="text.secondary">No anomalies detected</Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 1.5 }}>
          Anomalies Detected ({anomalies.length})
        </Typography>
        <Box sx={{ display: "flex", gap: 1.5, overflowX: "auto", pb: 1 }}>
          {anomalies.map((a, idx) => {
            const isCritical = a.severity === "critical";
            const borderColor = isCritical ? theme.palette.error.main : theme.palette.warning.main;
            return (
              <Box
                key={`${a.sensorId}-${a.timestamp}`}
                onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                sx={{
                  minWidth: 180,
                  p: 1.5,
                  borderRadius: 2,
                  border: `1px solid ${borderColor}55`,
                  background: `${borderColor}08`,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  "&:hover": { border: `1px solid ${borderColor}` },
                  flexShrink: 0,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                  <Box
                    sx={{
                      width: 8, height: 8, borderRadius: "50%", bgcolor: borderColor,
                      animation: "pulse 1.5s infinite",
                    }}
                  />
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: "0.8rem" }}>
                    {a.sensorName}
                  </Typography>
                  <Chip
                    label={a.severity}
                    size="small"
                    sx={{
                      ml: "auto",
                      bgcolor: `${borderColor}22`,
                      color: borderColor,
                      fontSize: "0.6rem",
                      height: 18,
                      fontWeight: 700,
                    }}
                  />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700, color: borderColor }}>
                  {a.value.toFixed(2)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Deviation: {a.deviationScore.toFixed(1)}σ
                </Typography>
                <Collapse in={expandedIdx === idx}>
                  <Box sx={{ mt: 1, pt: 1, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    <Typography variant="caption" color="text.secondary">
                      Time: {new Date(a.timestamp).toLocaleString()}
                    </Typography>
                  </Box>
                </Collapse>
              </Box>
            );
          })}
        </Box>
      </CardContent>
    </Card>
  );
}
