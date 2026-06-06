import React, { useState } from "react";
import {
  Box, Card, CardContent, Chip, MenuItem, Select, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Typography, useTheme,
} from "@mui/material";
import type { MaintenancePlan } from "@/types";

interface Props {
  plans: MaintenancePlan[];
}

type SortField = "equipment" | "duration" | "status";

const STATUS_COLORS: Record<string, string> = {
  draft: "#9E9E9E", approved: "#40C4FF", in_progress: "#FFB74D", completed: "#69F0AE", cancelled: "#FF5252",
};

export default function ResourceAllocationTable({ plans }: Props) {
  const theme = useTheme();
  const [sortField, setSortField] = useState<SortField>("duration");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("asc"); }
  };

  const filtered = statusFilter === "all" ? plans : plans.filter((p) => p.status === statusFilter);
  const sorted = [...filtered].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    if (sortField === "duration") return (a.estimatedDurationHours - b.estimatedDurationHours) * dir;
    if (sortField === "status") return a.status.localeCompare(b.status) * dir;
    return a.equipmentId.localeCompare(b.equipmentId) * dir;
  });

  const totalHours = sorted.reduce((s, p) => s + p.estimatedDurationHours, 0);

  return (
    <Card>
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem" }}>Resource Allocation</Typography>
          <Select size="small" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ fontSize: "0.8rem", minWidth: 120 }}>
            <MenuItem value="all">All Status</MenuItem>
            {Object.keys(STATUS_COLORS).map((s) => <MenuItem key={s} value={s} sx={{ textTransform: "capitalize" }}>{s.replace("_", " ")}</MenuItem>)}
          </Select>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell><TableSortLabel active={sortField === "equipment"} direction={sortDir} onClick={() => handleSort("equipment")}>Equipment</TableSortLabel></TableCell>
                <TableCell><TableSortLabel active={sortField === "duration"} direction={sortDir} onClick={() => handleSort("duration")}>Duration</TableSortLabel></TableCell>
                <TableCell>Tasks</TableCell>
                <TableCell><TableSortLabel active={sortField === "status"} direction={sortDir} onClick={() => handleSort("status")}>Status</TableSortLabel></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map((p) => {
                const clr = STATUS_COLORS[p.status] ?? theme.palette.info.main;
                return (
                  <TableRow key={p.id} hover sx={{ "&:hover": { bgcolor: "rgba(0,212,255,0.03)" } }}>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 500, fontSize: "0.8rem" }}>{p.equipmentId.slice(0, 12)}</Typography></TableCell>
                    <TableCell><Typography variant="body2" sx={{ fontSize: "0.8rem" }}>{p.estimatedDurationHours}h</Typography></TableCell>
                    <TableCell><Typography variant="body2" sx={{ fontSize: "0.8rem" }}>{p.tasksJson.filter((t) => t.completed).length}/{p.tasksJson.length}</Typography></TableCell>
                    <TableCell><Chip label={p.status.replace("_", " ")} size="small" sx={{ bgcolor: `${clr}22`, color: clr, fontSize: "0.65rem", height: 20, fontWeight: 600, textTransform: "capitalize" }} /></TableCell>
                  </TableRow>
                );
              })}
              <TableRow sx={{ bgcolor: "rgba(255,255,255,0.02)" }}>
                <TableCell><Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.8rem" }}>Total</Typography></TableCell>
                <TableCell><Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.8rem" }}>{totalHours}h</Typography></TableCell>
                <TableCell colSpan={2} />
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}
