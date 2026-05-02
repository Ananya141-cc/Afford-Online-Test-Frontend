/**
 * Navbar Component
 * Navigation header for the application
 */

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  useMediaQuery,
  useTheme,
} from "@mui/material";
// Replace icon imports with simple text/SVG fallbacks to avoid external dependency

interface NavLink {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

const navLinks: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "All Notifications", href: "/notifications" },
  { label: "Priority Inbox", href: "/priority" },
];

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const theme = useTheme();
  const mediaQuery = useMediaQuery(theme.breakpoints.down("sm"));
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Hydration fix: only use media query result after mount
  useEffect(() => {
    setIsMobile(mediaQuery);
    setMounted(true);
  }, [mediaQuery]);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (href: string): boolean => {
    return pathname === href;
  };

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleNavClick = () => {
    setDrawerOpen(false);
  };

  const navContent = (
    <List sx={{ width: "100%" }}>
      {navLinks.map((link) => (
        <ListItem key={link.href} disablePadding>
          <ListItemButton
            component={Link}
            href={link.href}
            selected={isActive(link.href)}
            onClick={handleNavClick}
            sx={{
              "&.Mui-selected": {
                backgroundColor: "action.selected",
                borderLeft: "4px solid",
                borderColor: "primary.main",
                pl: isMobile ? 3.5 : 2,
              },
            }}
          >
            <ListItemText primary={link.label} />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );

  return (
    <>
      <AppBar position="sticky" elevation={2}>
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          {/* Logo/Title */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <span aria-hidden style={{ fontSize: 18 }}>🔔</span>
            <Typography
              variant="h6"
              component={Link}
              href="/"
              sx={{
                fontWeight: 700,
                textDecoration: "none",
                color: "inherit",
                fontSize: { xs: "1rem", sm: "1.25rem" },
              }}
            >
              Campus Notifications
            </Typography>
          </Box>

          {/* Desktop Navigation */}
          {!isMobile && (
            <Box sx={{ display: "flex", gap: 1 }}>
              {navLinks.map((link) => (
                <Button
                  key={link.href}
                  component={Link}
                  href={link.href}
                  color={isActive(link.href) ? "secondary" : "inherit"}
                  sx={{
                    fontWeight: isActive(link.href) ? 600 : 500,
                    borderBottom: isActive(link.href) ? "3px solid" : "none",
                    borderColor: isActive(link.href)
                      ? "secondary.main"
                      : "none",
                    pb: isActive(link.href) ? 0.5 : 1,
                    transition: "all 0.2s ease",
                    "&:hover": {
                      backgroundColor: "rgba(255,255,255,0.1)",
                    },
                  }}
                >
                  {link.label}
                </Button>
              ))}
            </Box>
          )}

          {/* Mobile Menu Button */}
          {isMobile && (
            <IconButton
              color="inherit"
              aria-label="menu"
              onClick={handleDrawerToggle}
              sx={{ ml: "auto" }}
            >
              <span aria-hidden style={{ fontSize: 18 }}>☰</span>
            </IconButton>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={handleDrawerToggle}
        PaperProps={{
          sx: {
            width: 250,
            backgroundColor: "#f5f5f5",
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 2,
            borderBottom: "1px solid #e0e0e0",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Menu
          </Typography>
          <IconButton onClick={handleDrawerToggle} size="small">
            <span aria-hidden style={{ fontSize: 16 }}>✖</span>
          </IconButton>
        </Box>
        {navContent}
      </Drawer>
    </>
  );
};

export default Navbar;
