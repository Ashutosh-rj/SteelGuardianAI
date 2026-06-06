import React from "react";
import { Autocomplete, Box, Chip, LinearProgress, TextField, Typography, useTheme } from "@mui/material";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import type { Equipment } from "@/types";

interface Props {
  equipment: Equipment[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

const STATUS_COLORS: Record<string, string> = {
  active: "#69F0AE", maintenance: "#FFB74D", inactive: "#9E9E9E", decommissioned: "#FF5252",
};

export default function EquipmentSelector({ equipment, selectedId, onSelect }: Props) {
  const theme = useTheme();
  const selected = equipment.find((e) => e.id === selectedId) ?? null;

  return (
    <Autocomplete
      value={selected}
      onChange={(_, newValue) => onSelect(newValue?.id ?? null)}
      options={equipment}
      groupBy={(option) => option.type}
      getOptionLabel={(option) => option.name}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder="Select Equipment..."
          size="small"
          sx={{ minWidth: 280 }}
        />
      )}
      renderOption={(props, option) => {
        const healthScore = 70 + Math.floor(Math.random() * 30);
        const color = STATUS_COLORS[option.status] ?? theme.palette.info.main;
        return (
          <Box component="li" {...props} sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1 }}>
            <FiberManualRecordIcon sx={{ fontSize: 8, color }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
                {option.name}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Chip label={option.type} size="small" sx={{ height: 18, fontSize: "0.6rem" }} />
                <LinearProgress
                  variant="determinate"
                  value={healthScore}
                  sx={{
                    flex: 1, height: 4, borderRadius: 2,
                    bgcolor: "rgba(255,255,255,0.06)",
                    "& .MuiLinearProgress-bar": {
                      bgcolor: healthScore > 70 ? "success.main" : healthScore > 40 ? "warning.main" : "error.main",
                    },
                  }}
                />
                <Typography variant="caption" sx={{ fontSize: "0.65rem", minWidth: 24 }}>
                  {healthScore}
                </Typography>
              </Box>
            </Box>
          </Box>
        );
      }}
    />
  );
}
