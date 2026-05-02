"use client";

import React, { useMemo } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { Box } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import { Navbar } from "./Navbar";

// Define theme inline to ensure it's created only once per component instance
const createAppTheme = () =>
  createTheme({
    palette: {
      primary: {
        main: "#1976d2",
        light: "#42a5f5",
        dark: "#1565c0",
        contrastText: "#fff",
      },
      secondary: {
        main: "#f57c00",
        light: "#ffb74d",
        dark: "#e65100",
        contrastText: "#fff",
      },
      error: {
        main: "#d32f2f",
        light: "#ef5350",
        dark: "#c62828",
      },
      warning: {
        main: "#f57f17",
        light: "#fbc02d",
        dark: "#e65100",
      },
      success: {
        main: "#388e3c",
        light: "#4caf50",
        dark: "#2e7d32",
      },
      info: {
        main: "#0288d1",
        light: "#03a9f4",
        dark: "#01579b",
      },
      background: {
        default: "#f5f5f5",
        paper: "#fff",
      },
      divider: "#e0e0e0",
    },
  });

export const ThemeWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // useMemo ensures theme is only created once
  const theme = useMemo(() => createAppTheme(), []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Navbar />
      <Box
        component="main"
        sx={{
          flex: 1,
          backgroundColor: "background.default",
          minHeight: "calc(100vh - 64px)",
          py: { xs: 2, sm: 3 },
          px: { xs: 1, sm: 2 },
        }}
      >
        <Box
          sx={{
            maxWidth: 1200,
            mx: "auto",
            width: "100%",
          }}
        >
          {children}
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default ThemeWrapper;
