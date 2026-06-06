import React, { useState } from "react";
import { Box, Button, Card, CardContent, Checkbox, Chip, Collapse, Typography, useTheme } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ScheduleIcon from "@mui/icons-material/Schedule";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import type { MaintenancePlan } from "@/types";

interface Props {
  plan: MaintenancePlan;
  onStatusChange?: (id: string, status: string) => void;
}

const STATUS_COLORS: Record<string, string> = {
  draft: "#9E9E9E", approved: "#40C4FF", in_progress: "#FFB74D", completed: "#69F0AE", cancelled: "#FF5252",
};

const NEXT_STATUS: Record<string, string> = {
  draft: "approved", approved: "in_progress", in_progress: "completed",
};

export default function WorkOrderCard({ plan, onStatusChange }: Props) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const color = STATUS_COLORS[plan.status] ?? theme.palette.info.main;
  const nextStatus = NEXT_STATUS[plan.status];
  const completedTasks = plan.tasksJson.filter((t) => t.completed).length;
  const totalTasks = plan.tasksJson.length;

  return (
    <Card sx={{ borderTop: `3px solid ${color}`, minWidth: 280 }}>
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
          <Chip label={plan.status.replace("_", " ")} size="small"
            sx={{ bgcolor: `${color}22`, color, fontWeight: 600, fontSize: "0.65rem", height: 22, textTransform: "capitalize" }}
          />
          <Typography variant="caption" color="text.secondary">{completedTasks}/{totalTasks} tasks</Typography>
        </Box>

        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
          Equipment {plan.equipmentId.slice(0, 8)}
        </Typography>

        <Box sx={{ display: "flex", gap: 2, mb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <ScheduleIcon sx={{ fontSize: 14, color: "text.secondary" }} />
            <Typography variant="caption" color="text.secondary">{plan.estimatedDurationHours}h</Typography>
          </Box>
        </Box>

        {/* Task list */}
        <Box sx={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 0.5 }} onClick={() => setExpanded(!expanded)}>
          <Typography variant="caption" color="primary.main" sx={{ fontWeight: 500 }}>Tasks</Typography>
          <ExpandMoreIcon sx={{ fontSize: 16, color: "primary.main", transform: expanded ? "rotate(180deg)" : "none", transition: "0.2s" }} />
        </Box>
        <Collapse in={expanded}>
          <Box sx={{ mt: 1 }}>
            {plan.tasksJson.map((task) => (
              <Box key={task.id} sx={{ display: "flex", alignItems: "center", gap: 0.5, py: 0.3 }}>
                <Checkbox checked={task.completed} size="small" disabled
                  sx={{ p: 0.3, "& .MuiSvgIcon-root": { fontSize: 16 } }}
                />
                <Typography variant="caption" sx={{ textDecoration: task.completed ? "line-through" : "none", opacity: task.completed ? 0.5 : 1 }}>
                  {task.name}
                </Typography>
              </Box>
            ))}
          </Box>
        </Collapse>

        {nextStatus && (
          <Button size="small" variant="outlined" fullWidth
            onClick={() => onStatusChange?.(plan.id, nextStatus)}
            sx={{ mt: 1.5, fontSize: "0.75rem", textTransform: "capitalize" }}
          >
            Move to {nextStatus.replace("_", " ")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
