/**
 * LoadingSpinner Component
 * Displays loading indicator
 */

"use client";

import React from "react";
import { Box, CircularProgress, Typography } from "@mui/material";
import { LoadingSpinnerProps } from "@/types/notifications";

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "Loading notifications...",
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        py: 8,
        minHeight: "300px",
      }}
    >
      <CircularProgress size={48} thickness={4} />
      <Typography
        variant="body2"
        sx={{
          mt: 2,
          color: "text.secondary",
          fontWeight: 500,
        }}
      >
        {message}
      </Typography>
    </Box>
  );
};

export default LoadingSpinner;

/**
 * ErrorBoundary Component
 * Catches and displays component errors
 */

import { ErrorBoundaryProps } from "@/types/notifications";
import { Alert, Button } from "@mui/material";

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ p: 2 }}>
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={this.handleRetry}>
                RETRY
              </Button>
            }
            sx={{ mb: 2 }}
          >
            Something went wrong. Please try again.
          </Alert>
          <Typography variant="caption" sx={{ color: "error.main" }}>
            {this.state.error?.message}
          </Typography>
        </Box>
      );
    }

    return this.props.children;
  }
}

// Export ErrorBoundary as a named export (keep only one default export per file)
