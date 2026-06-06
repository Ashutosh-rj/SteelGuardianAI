import React from "react";
import { Button, ButtonGroup, useTheme } from "@mui/material";
import type { TimeRange } from "@/types";

interface Props {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
}

const PRESETS: { label: string; value: TimeRange }[] = [
  { label: "1H", value: "1H" },
  { label: "6H", value: "6H" },
  { label: "24H", value: "24H" },
  { label: "7D", value: "7D" },
  { label: "30D", value: "30D" },
];

export default function TimeRangeFilter({ value, onChange }: Props) {
  const theme = useTheme();

  return (
    <ButtonGroup size="small" variant="outlined">
      {PRESETS.map((p) => (
        <Button
          key={p.value}
          onClick={() => onChange(p.value)}
          sx={{
            px: 1.8,
            py: 0.5,
            fontSize: "0.75rem",
            fontWeight: 600,
            color: value === p.value ? "#fff" : "text.secondary",
            bgcolor: value === p.value ? "primary.main" : "transparent",
            borderColor: value === p.value ? "primary.main" : "rgba(255,255,255,0.12)",
            "&:hover": {
              bgcolor: value === p.value ? "primary.dark" : "rgba(0,212,255,0.05)",
              borderColor: "primary.main",
            },
          }}
        >
          {p.label}
        </Button>
      ))}
    </ButtonGroup>
  );
}
