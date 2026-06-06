import React, { useState } from "react";
import { Box, Card, CardContent, Collapse, Typography, useTheme } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import ErrorIcon from "@mui/icons-material/Error";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { AgentPhase } from "@/types";

interface Props {
  phases: AgentPhase[];
}

const PARALLEL_PHASES = new Set(["Failure Prediction", "Knowledge Retrieval"]);

export default function AgentExecutionTree({ phases }: Props) {
  const theme = useTheme();
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const getIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircleIcon sx={{ fontSize: 20, color: "success.main" }} />;
      case "active": return <RadioButtonCheckedIcon sx={{ fontSize: 20, color: "primary.main", animation: "pulse 1.5s infinite" }} />;
      case "error": return <ErrorIcon sx={{ fontSize: 20, color: "error.main" }} />;
      default: return <RadioButtonUncheckedIcon sx={{ fontSize: 20, color: "text.secondary", opacity: 0.3 }} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return theme.palette.success.main;
      case "active": return theme.palette.primary.main;
      case "error": return theme.palette.error.main;
      default: return theme.palette.text.secondary;
    }
  };

  // Split phases into before-parallel, parallel pair, after-parallel
  const parallelIndices = phases.map((p, i) => PARALLEL_PHASES.has(p.name) ? i : -1).filter((i) => i !== -1);
  const hasParallel = parallelIndices.length === 2;

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 2 }}>
          Agent Execution Pipeline
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
          {phases.map((phase, idx) => {
            const isExpanded = expandedIdx === idx;
            const color = getStatusColor(phase.status);
            const isParallel = PARALLEL_PHASES.has(phase.name);
            const isFirstParallel = hasParallel && idx === parallelIndices[0];
            const isSecondParallel = hasParallel && idx === parallelIndices[1];

            if (isSecondParallel) return null; // render alongside first parallel

            return (
              <React.Fragment key={phase.name}>
                {/* Connector */}
                {idx > 0 && !isSecondParallel && (
                  <Box sx={{ width: 2, height: 16, bgcolor: "rgba(255,255,255,0.08)" }} />
                )}

                {/* Parallel branch */}
                {isFirstParallel && hasParallel ? (
                  <Box sx={{ display: "flex", gap: 3, alignItems: "flex-start" }}>
                    {[phases[parallelIndices[0]], phases[parallelIndices[1]]].map((p, pi) => (
                      <Box
                        key={p.name}
                        onClick={() => setExpandedIdx(expandedIdx === parallelIndices[pi] ? null : parallelIndices[pi])}
                        sx={{
                          display: "flex", alignItems: "center", gap: 1.5,
                          px: 2, py: 1.2, borderRadius: 2,
                          bgcolor: `${getStatusColor(p.status)}08`,
                          border: `1px solid ${getStatusColor(p.status)}22`,
                          cursor: "pointer", transition: "all 0.2s", minWidth: 200,
                          "&:hover": { bgcolor: `${getStatusColor(p.status)}12` },
                        }}
                      >
                        {getIcon(p.status)}
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.85rem", color: getStatusColor(p.status) }}>{p.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{p.duration}ms</Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Box
                    onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                    sx={{
                      display: "flex", alignItems: "center", gap: 1.5,
                      px: 2.5, py: 1.2, borderRadius: 2,
                      bgcolor: `${color}08`, border: `1px solid ${color}22`,
                      cursor: "pointer", transition: "all 0.2s", minWidth: 240,
                      "&:hover": { bgcolor: `${color}12` },
                    }}
                  >
                    {getIcon(phase.status)}
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.85rem", color }}>{phase.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{phase.duration}ms</Typography>
                    </Box>
                    <ExpandMoreIcon sx={{ fontSize: 18, color: "text.secondary", transform: isExpanded ? "rotate(180deg)" : "none", transition: "0.2s" }} />
                  </Box>
                )}

                {/* Expanded details */}
                <Collapse in={isExpanded} sx={{ width: "100%", maxWidth: 500 }}>
                  <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: "rgba(255,255,255,0.02)", mt: 0.5, mx: 2 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>Input:</Typography>
                    <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 0.5 }}>{phase.inputSummary}</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>Output:</Typography>
                    <Typography variant="caption" display="block" color="text.secondary">{phase.outputSummary}</Typography>
                  </Box>
                </Collapse>
              </React.Fragment>
            );
          })}
        </Box>
      </CardContent>
    </Card>
  );
}
