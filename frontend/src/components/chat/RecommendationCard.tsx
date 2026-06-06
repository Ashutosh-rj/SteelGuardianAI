import React, { useState } from "react";
import { Box, Button, Card, CardContent, Chip, Collapse, Rating, Typography, useTheme } from "@mui/material";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import ScheduleIcon from "@mui/icons-material/Schedule";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { Recommendation } from "@/types";

interface Props {
  recommendation: Recommendation;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: "#FF5252", HIGH: "#FF9800", MEDIUM: "#FFB74D", LOW: "#69F0AE",
};

export default function RecommendationCard({ recommendation: rec, onApprove, onReject }: Props) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const color = PRIORITY_COLORS[rec.priority] ?? theme.palette.info.main;

  return (
    <Card sx={{ border: `1px solid ${color}33`, "&:hover": { borderColor: `${color}66` } }}>
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
          <Chip label={rec.priority} size="small"
            sx={{ bgcolor: `${color}22`, color, fontWeight: 700, fontSize: "0.65rem", height: 22 }}
          />
          <Chip label={rec.status} size="small" variant="outlined"
            sx={{ fontSize: "0.65rem", height: 22, borderColor: "rgba(255,255,255,0.12)" }}
          />
        </Box>

        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, lineHeight: 1.4 }}>
          {rec.action}
        </Typography>

        <Box sx={{ display: "flex", gap: 2, mb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <AttachMoneyIcon sx={{ fontSize: 14, color: "text.secondary" }} />
            <Typography variant="caption" color="text.secondary">
              ${rec.estimatedCost.toLocaleString()}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <ScheduleIcon sx={{ fontSize: 14, color: "text.secondary" }} />
            <Typography variant="caption" color="text.secondary">
              {rec.estimatedDowntimeHours}h downtime
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, cursor: "pointer" }} onClick={() => setExpanded(!expanded)}>
          <Typography variant="caption" color="primary.main" sx={{ fontWeight: 500 }}>Rationale</Typography>
          <ExpandMoreIcon sx={{ fontSize: 16, color: "primary.main", transform: expanded ? "rotate(180deg)" : "none", transition: "0.2s" }} />
        </Box>
        <Collapse in={expanded}>
          <Typography variant="body2" sx={{ mt: 1, color: "text.secondary", fontSize: "0.8rem", lineHeight: 1.5 }}>
            {rec.rationale}
          </Typography>
        </Collapse>

        {rec.status === "pending" && (
          <Box sx={{ display: "flex", gap: 1, mt: 1.5 }}>
            <Button size="small" variant="contained" color="success" onClick={() => onApprove?.(rec.id)}
              sx={{ fontSize: "0.75rem", py: 0.3, flex: 1 }}>
              Approve
            </Button>
            <Button size="small" variant="outlined" color="error" onClick={() => onReject?.(rec.id)}
              sx={{ fontSize: "0.75rem", py: 0.3, flex: 1 }}>
              Reject
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
