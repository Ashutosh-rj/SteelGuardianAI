import React from "react";
import { Box, Step, StepLabel, Stepper, Typography, useTheme } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import ErrorIcon from "@mui/icons-material/Error";
import type { AgentProgress } from "@/types";

interface Props {
  progress: AgentProgress | null;
  phases?: string[];
}

const DEFAULT_PHASES = [
  "Health Assessment", "Failure Prediction", "Knowledge Retrieval",
  "Root Cause Analysis", "Business Impact", "Maintenance Planning",
  "Decision", "Human Approval", "Learning",
];

function getPhaseIndex(phaseName: string, phases: string[]): number {
  return phases.findIndex((p) => p.toLowerCase().replace(/\s/g, "").includes(phaseName.toLowerCase().replace(/[\s_]/g, "")));
}

export default function AgentProgressTracker({ progress, phases = DEFAULT_PHASES }: Props) {
  const theme = useTheme();
  const activeIndex = progress ? getPhaseIndex(progress.phase, phases) : -1;

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, letterSpacing: 0.5 }}>
        Agent Pipeline {progress ? `— ${progress.node}` : ""}
      </Typography>

      <Stepper activeStep={activeIndex} orientation="vertical" sx={{ ".MuiStepConnector-line": { borderColor: "rgba(255,255,255,0.08)", minHeight: 16 } }}>
        {phases.map((phase, idx) => {
          const isComplete = idx < activeIndex;
          const isActive = idx === activeIndex;
          const isError = false;

          return (
            <Step key={phase} completed={isComplete}>
              <StepLabel
                icon={
                  isError ? <ErrorIcon sx={{ color: "error.main", fontSize: 20 }} /> :
                  isComplete ? <CheckCircleIcon sx={{ color: "success.main", fontSize: 20 }} /> :
                  isActive ? <RadioButtonCheckedIcon sx={{ color: "primary.main", fontSize: 20, animation: "pulse 1.5s infinite" }} /> :
                  <RadioButtonUncheckedIcon sx={{ color: "text.secondary", fontSize: 20, opacity: 0.3 }} />
                }
                sx={{
                  "& .MuiStepLabel-label": {
                    color: isActive ? "primary.main" : isComplete ? "text.primary" : "text.secondary",
                    fontWeight: isActive ? 600 : 400,
                    fontSize: "0.8rem",
                  },
                }}
              >
                {phase}
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>
    </Box>
  );
}
