import React, { useState, useMemo } from "react";
import { Box, Card, CardContent, Chip, IconButton, Typography, useTheme } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, format,
  isSameMonth, isToday, isSameDay, addMonths, subMonths,
} from "date-fns";
import type { MaintenanceLog, MaintenancePlan } from "@/types";

interface Props {
  logs: MaintenanceLog[];
  plans: MaintenancePlan[];
}

const TYPE_COLORS: Record<string, string> = {
  preventive: "#40C4FF",
  corrective: "#FF5252",
  predictive: "#7C4DFF",
  emergency: "#FF9800",
};

export default function MaintenanceCalendar({ logs, plans }: Props) {
  const theme = useTheme();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);

  const days = useMemo(() => {
    const result: Date[] = [];
    let day = calStart;
    while (day <= calEnd) {
      result.push(day);
      day = addDays(day, 1);
    }
    return result;
  }, [currentMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, MaintenanceLog[]>();
    for (const log of logs) {
      const key = format(new Date(log.date), "yyyy-MM-dd");
      const arr = map.get(key) ?? [];
      arr.push(log);
      map.set(key, arr);
    }
    return map;
  }, [logs]);

  const selectedEvents = selectedDate ? eventsByDate.get(format(selectedDate, "yyyy-MM-dd")) ?? [] : [];

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        {/* Header */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <IconButton size="small" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <ChevronLeftIcon />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem" }}>
            {format(currentMonth, "MMMM yyyy")}
          </Typography>
          <IconButton size="small" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <ChevronRightIcon />
          </IconButton>
        </Box>

        {/* Weekday labels */}
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 0.5, mb: 0.5 }}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <Typography key={d} variant="caption" sx={{ textAlign: "center", fontWeight: 600, color: "text.secondary", fontSize: "0.7rem" }}>
              {d}
            </Typography>
          ))}
        </Box>

        {/* Day grid */}
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 0.5 }}>
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const events = eventsByDate.get(key) ?? [];
            const isMonth = isSameMonth(day, monthStart);
            const today = isToday(day);
            const isSelected = selectedDate && isSameDay(day, selectedDate);

            return (
              <Box
                key={key}
                onClick={() => setSelectedDate(day)}
                sx={{
                  p: 0.5,
                  minHeight: 50,
                  borderRadius: 1.5,
                  cursor: "pointer",
                  bgcolor: isSelected ? "rgba(0,212,255,0.1)" : today ? "rgba(0,212,255,0.04)" : "transparent",
                  border: isSelected ? "1px solid rgba(0,212,255,0.3)" : today ? "1px solid rgba(0,212,255,0.15)" : "1px solid transparent",
                  opacity: isMonth ? 1 : 0.3,
                  "&:hover": { bgcolor: "rgba(0,212,255,0.06)" },
                  transition: "all 0.15s",
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: today ? 700 : 400, color: today ? "primary.main" : "text.primary", fontSize: "0.75rem" }}>
                  {format(day, "d")}
                </Typography>
                <Box sx={{ display: "flex", gap: 0.3, flexWrap: "wrap", mt: 0.3 }}>
                  {events.slice(0, 3).map((e, i) => (
                    <Box key={i} sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: TYPE_COLORS[e.type] ?? "#9E9E9E" }} />
                  ))}
                </Box>
              </Box>
            );
          })}
        </Box>

        {/* Selected day events */}
        {selectedDate && selectedEvents.length > 0 && (
          <Box sx={{ mt: 2, p: 1.5, borderRadius: 2, bgcolor: "rgba(255,255,255,0.03)" }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              {format(selectedDate, "MMMM d, yyyy")}
            </Typography>
            {selectedEvents.map((e) => (
              <Box key={e.id} sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: TYPE_COLORS[e.type] ?? "#9E9E9E" }} />
                <Chip label={e.type} size="small" sx={{ fontSize: "0.6rem", height: 18 }} />
                <Typography variant="caption">{e.description}</Typography>
              </Box>
            ))}
          </Box>
        )}

        {/* Legend */}
        <Box sx={{ display: "flex", gap: 2, mt: 2, justifyContent: "center" }}>
          {Object.entries(TYPE_COLORS).map(([type, clr]) => (
            <Box key={type} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: clr }} />
              <Typography variant="caption" sx={{ fontSize: "0.65rem", textTransform: "capitalize" }}>{type}</Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}
