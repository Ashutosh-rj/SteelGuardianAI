import React, { useState } from "react";
import { Box, Card, CardContent, Chip, Collapse, LinearProgress, Typography, useTheme } from "@mui/material";
import LinkIcon from "@mui/icons-material/Link";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { KnowledgeSource } from "@/types";

interface Props {
  sources: KnowledgeSource[];
}

const SOURCE_COLORS: Record<string, string> = {
  sop: "#00D4FF",
  manual: "#7C4DFF",
  history: "#FFB74D",
};

export default function KnowledgeSourceCitation({ sources }: Props) {
  const theme = useTheme();
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const sorted = [...sources].sort((a, b) => b.relevanceScore - a.relevanceScore);

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 2 }}>
          Knowledge Sources ({sources.length})
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {sorted.map((src, idx) => {
            const color = SOURCE_COLORS[src.source] ?? theme.palette.info.main;
            const isExpanded = expandedIdx === idx;

            return (
              <Box
                key={idx}
                sx={{
                  p: 1.5, borderRadius: 2,
                  border: `1px solid ${color}22`,
                  bgcolor: `${color}06`,
                  transition: "all 0.2s",
                  "&:hover": { border: `1px solid ${color}44` },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                  <Chip
                    label={src.source.toUpperCase()}
                    size="small"
                    sx={{ bgcolor: `${color}22`, color, fontSize: "0.6rem", height: 20, fontWeight: 700 }}
                  />
                  {src.source === "sop" && <LinkIcon sx={{ fontSize: 14, color: "text.secondary" }} />}
                  <Box sx={{ flex: 1 }} />
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, minWidth: 80 }}>
                    <LinearProgress
                      variant="determinate"
                      value={src.relevanceScore * 100}
                      sx={{
                        flex: 1, height: 4, borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)",
                        "& .MuiLinearProgress-bar": { bgcolor: color, borderRadius: 2 },
                      }}
                    />
                    <Typography variant="caption" sx={{ fontSize: "0.65rem", fontWeight: 600, color }}>
                      {(src.relevanceScore * 100).toFixed(0)}%
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: "0.85rem", mb: 0.5 }}>
                  {src.title}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: "0.78rem", lineHeight: 1.5, cursor: "pointer" }}
                  onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                >
                  {isExpanded ? src.content : src.content.slice(0, 120) + (src.content.length > 120 ? "..." : "")}
                  {src.content.length > 120 && (
                    <ExpandMoreIcon sx={{
                      fontSize: 14, ml: 0.5, verticalAlign: "middle",
                      transform: isExpanded ? "rotate(180deg)" : "none", transition: "0.2s",
                    }} />
                  )}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </CardContent>
    </Card>
  );
}
