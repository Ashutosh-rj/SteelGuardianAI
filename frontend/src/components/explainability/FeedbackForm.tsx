import React, { useState } from "react";
import {
  Box, Button, Card, CardContent, FormControlLabel, Radio, RadioGroup,
  Rating, TextField, Typography, useTheme,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import StarIcon from "@mui/icons-material/Star";
import { useSubmitFeedback } from "@/hooks/useApi";

interface Props {
  recommendationId: string;
  onSubmit?: () => void;
}

export default function FeedbackForm({ recommendationId, onSubmit }: Props) {
  const theme = useTheme();
  const [rating, setRating] = useState<number | null>(null);
  const [outcome, setOutcome] = useState("effective");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const submitMutation = useSubmitFeedback();

  const handleSubmit = () => {
    if (!rating) return;
    submitMutation.mutate(
      {
        recommendationId,
        rating,
        comment,
        outcome,
      },
      {
        onSuccess: () => {
          setSubmitted(true);
          onSubmit?.();
        },
      }
    );
  };

  if (submitted) {
    return (
      <Card>
        <CardContent sx={{ p: 4, textAlign: "center" }}>
          <Box
            sx={{
              width: 64, height: 64, borderRadius: "50%",
              bgcolor: "rgba(105,240,174,0.15)", display: "flex",
              alignItems: "center", justifyContent: "center",
              mx: "auto", mb: 2, animation: "fadeIn 0.5s ease",
            }}
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 36, color: "success.main" }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Thank You!</Typography>
          <Typography variant="body2" color="text.secondary">
            Your feedback helps improve future recommendations.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", mb: 2 }}>
          Feedback
        </Typography>

        {/* Star Rating */}
        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Rating</Typography>
        <Rating
          value={rating}
          onChange={(_, v) => setRating(v)}
          size="large"
          emptyIcon={<StarIcon sx={{ opacity: 0.2, fontSize: "inherit" }} />}
          sx={{
            mb: 2,
            "& .MuiRating-iconFilled": { color: "#FFB74D" },
            "& .MuiRating-iconHover": { color: "#FF9800" },
          }}
        />

        {/* Outcome */}
        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Outcome</Typography>
        <RadioGroup row value={outcome} onChange={(e) => setOutcome(e.target.value)} sx={{ mb: 2 }}>
          {[
            { value: "effective", label: "Effective", color: "success.main" },
            { value: "partially_effective", label: "Partial", color: "warning.main" },
            { value: "ineffective", label: "Ineffective", color: "error.main" },
          ].map((opt) => (
            <FormControlLabel
              key={opt.value}
              value={opt.value}
              control={<Radio size="small" />}
              label={<Typography variant="body2" sx={{ fontSize: "0.8rem" }}>{opt.label}</Typography>}
            />
          ))}
        </RadioGroup>

        {/* Comment */}
        <TextField
          fullWidth multiline rows={3} size="small"
          placeholder="Additional comments..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          sx={{ mb: 2 }}
        />

        <Button
          variant="contained" fullWidth
          onClick={handleSubmit}
          disabled={!rating || submitMutation.isPending}
        >
          {submitMutation.isPending ? "Submitting..." : "Submit Feedback"}
        </Button>
      </CardContent>
    </Card>
  );
}
