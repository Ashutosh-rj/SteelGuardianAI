import React from "react";
import { Box, Chip, IconButton, Tooltip, Typography, useTheme } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import { formatDistanceToNow } from "date-fns";
import type { ChatMessage } from "@/types";

interface Props {
  message: ChatMessage;
}

export default function MessageBubble({ message }: Props) {
  const theme = useTheme();
  const isUser = message.role === "user";
  const isAgent = message.role === "agent_step";

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
  };

  if (isAgent) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", animation: "fadeIn 0.3s ease" }}>
        <Box
          sx={{
            display: "flex", alignItems: "center", gap: 1,
            px: 2, py: 0.5, borderRadius: 3,
            bgcolor: "rgba(124,77,255,0.08)",
            border: "1px solid rgba(124,77,255,0.15)",
          }}
        >
          <SmartToyIcon sx={{ fontSize: 14, color: "secondary.main" }} />
          <Typography variant="caption" sx={{ color: "secondary.light", fontSize: "0.72rem" }}>
            {message.agentName && <strong>{message.agentName}: </strong>}
            {message.content}
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        animation: "slideUp 0.3s ease",
      }}
    >
      <Box
        sx={{
          maxWidth: "75%",
          px: 2,
          py: 1.5,
          borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
          background: isUser
            ? "linear-gradient(135deg, #00D4FF 0%, #7C4DFF 100%)"
            : theme.palette.mode === "dark"
              ? "rgba(30,41,59,0.8)"
              : "rgba(241,245,249,0.9)",
          color: isUser ? "#fff" : theme.palette.text.primary,
          border: isUser ? "none" : `1px solid ${theme.palette.divider}`,
          position: "relative",
          "&:hover .copy-btn": { opacity: 1 },
        }}
      >
        <Typography
          variant="body2"
          sx={{
            whiteSpace: "pre-wrap",
            lineHeight: 1.6,
            "& strong": { fontWeight: 600 },
            "& code": {
              fontFamily: '"JetBrains Mono", monospace',
              bgcolor: "rgba(0,0,0,0.2)",
              px: 0.5,
              borderRadius: 0.5,
              fontSize: "0.8em",
            },
          }}
        >
          {message.content}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 0.5 }}>
          <Typography variant="caption" sx={{ opacity: 0.6, fontSize: "0.65rem" }}>
            {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
          </Typography>
          {!isUser && (
            <Tooltip title="Copy">
              <IconButton
                className="copy-btn"
                size="small"
                onClick={handleCopy}
                sx={{ opacity: 0, transition: "opacity 0.2s", p: 0.3 }}
              >
                <ContentCopyIcon sx={{ fontSize: 13 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>
    </Box>
  );
}
