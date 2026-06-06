import React from "react";
import { Box, Typography, useTheme } from "@mui/material";

interface Props {
  text: string;
  isStreaming: boolean;
}

export default function StreamingResponse({ text, isStreaming }: Props) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        px: 2,
        py: 1.5,
        borderRadius: "16px 16px 16px 4px",
        background: theme.palette.mode === "dark" ? "rgba(30,41,59,0.8)" : "rgba(241,245,249,0.9)",
        border: `1px solid ${theme.palette.divider}`,
        animation: "fadeIn 0.3s ease",
        transition: "height 0.2s ease",
      }}
    >
      <Typography
        variant="body2"
        sx={{
          whiteSpace: "pre-wrap",
          lineHeight: 1.6,
          "& code": {
            fontFamily: '"JetBrains Mono", monospace',
            bgcolor: "rgba(0,0,0,0.2)",
            px: 0.5,
            borderRadius: 0.5,
            fontSize: "0.8em",
          },
        }}
      >
        {text}
        {isStreaming && (
          <Box
            component="span"
            sx={{
              display: "inline-block",
              width: 2,
              height: 16,
              bgcolor: "primary.main",
              ml: 0.5,
              animation: "pulse 0.8s infinite",
              verticalAlign: "text-bottom",
            }}
          />
        )}
      </Typography>
    </Box>
  );
}
