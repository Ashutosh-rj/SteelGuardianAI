import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { Alert, Box, Button, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

interface Props { children: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error: Error): State { return { hasError: true, error }; }
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void { console.error("[ErrorBoundary]", error, errorInfo); }
  handleReset = () => { this.setState({ hasError: false, error: null }); };
  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400, p: 4 }}>
          <Box sx={{ maxWidth: 500, p: 4, borderRadius: 3, background: "rgba(15,23,42,0.7)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,82,82,0.2)", textAlign: "center" }}>
            <ErrorOutlineIcon sx={{ fontSize: 56, color: "error.main", mb: 2 }} />
            <Typography variant="h5" gutterBottom>Something went wrong</Typography>
            <Alert severity="error" sx={{ mb: 3, textAlign: "left" }}>{this.state.error?.message ?? "An unexpected error occurred."}</Alert>
            <Button variant="contained" color="primary" onClick={this.handleReset}>Try Again</Button>
          </Box>
        </Box>
      );
    }
    return this.props.children;
  }
}
