import React, { useEffect, useRef, useState } from "react";
import { Box, Button, Card, IconButton, TextField, Typography, useTheme } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import MessageBubble from "./MessageBubble";
import type { ChatMessage } from "@/types";

interface Props {
  messages: ChatMessage[];
  onSend: (text: string) => void;
  isLoading?: boolean;
}

const SUGGESTIONS = [
  "Analyze equipment health for Hot Rolling Stand 1",
  "What are the top failure risks right now?",
  "Generate a maintenance plan for next week",
  "Explain the latest prediction",
];

export default function ChatWindow({ messages, onSend, isLoading = false }: Props) {
  const theme = useTheme();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Messages */}
      <Box sx={{ flex: 1, overflowY: "auto", p: 2.5, display: "flex", flexDirection: "column", gap: 1.5 }}>
        {messages.length === 0 && (
          <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
            <Box
              sx={{
                width: 64, height: 64, borderRadius: "50%",
                background: "linear-gradient(135deg, #00D4FF 0%, #7C4DFF 100%)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.5rem",
              }}
            >
              🛡️
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>SteelGuardian AI Copilot</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", maxWidth: 400 }}>
              Ask me about equipment health, failure predictions, root cause analysis, or maintenance planning.
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, justifyContent: "center", mt: 1 }}>
              {SUGGESTIONS.map((s) => (
                <Button
                  key={s} size="small" variant="outlined"
                  onClick={() => onSend(s)}
                  sx={{ textTransform: "none", borderRadius: 3, fontSize: "0.78rem" }}
                >
                  {s}
                </Button>
              ))}
            </Box>
          </Box>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <Box sx={{ display: "flex", gap: 0.5, pl: 2, animation: "pulse 1s infinite" }}>
            {[0, 1, 2].map((i) => (
              <Box key={i} sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "primary.main", opacity: 0.6, animation: `pulse 1s ${i * 0.2}s infinite` }} />
            ))}
          </Box>
        )}
        <div ref={bottomRef} />
      </Box>

      {/* Input */}
      <Box
        sx={{
          p: 2, borderTop: `1px solid ${theme.palette.divider}`,
          background: theme.palette.mode === "dark" ? "rgba(15,23,42,0.5)" : "rgba(255,255,255,0.5)",
          backdropFilter: "blur(10px)",
        }}
      >
        <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
          <TextField
            fullWidth multiline maxRows={4} size="small"
            placeholder="Ask SteelGuardian AI..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <IconButton
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            sx={{
              bgcolor: "primary.main",
              color: "#fff",
              width: 40, height: 40,
              "&:hover": { bgcolor: "primary.dark" },
              "&:disabled": { bgcolor: "rgba(255,255,255,0.05)" },
            }}
          >
            <SendIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
      </Box>
    </Card>
  );
}
