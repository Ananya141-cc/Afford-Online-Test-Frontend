/**
 * NotificationCard Component
 * Individual notification display card
 */

"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Chip,
  Box,
  Typography,
  Tooltip,
  IconButton,
  Stack,
} from "@mui/material";
import { NotificationCardProps } from "@/types/notifications";

/**
 * Get color for notification type chip
 */
const getTypeColor = (
  type: string,
):
  | "default"
  | "primary"
  | "secondary"
  | "error"
  | "info"
  | "success"
  | "warning" => {
  switch (type) {
    case "Placement":
      return "primary";
    case "Result":
      return "warning";
    case "Event":
      return "success";
    default:
      return "default";
  }
};

/**
 * Get background color for notification based on type
 */
const getBackgroundColor = (type: string): string => {
  switch (type) {
    case "Placement":
      return "rgba(25, 118, 210, 0.05)";
    case "Result":
      return "rgba(245, 124, 0, 0.05)";
    case "Event":
      return "rgba(56, 142, 60, 0.05)";
    default:
      return "rgba(0, 0, 0, 0.02)";
  }
};

const formatTimeAgo = (timestamp: string): string => {
  const date = new Date(timestamp);
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
};

const formatFullDate = (timestamp: string): string => {
  return new Date(timestamp).toLocaleString();
};

export const NotificationCard: React.FC<NotificationCardProps> = React.memo(
  ({ notification, isNew, onView }) => {
    const [isHovered, setIsHovered] = useState(false);

    const handleClick = () => {
      onView();
    };

    const relativeTime = formatTimeAgo(notification.timestamp);
    const fullDate = formatFullDate(notification.timestamp);

    return (
      <Card
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        sx={{
          cursor: "pointer",
          backgroundColor: isNew
            ? getBackgroundColor(notification.type)
            : "inherit",
          border: isNew ? "2px solid #f57f17" : "1px solid #e0e0e0",
          transition: "all 0.2s ease",
          mb: 2,
          "&:hover": {
            boxShadow: "0 8px 16px rgba(0,0,0,0.15)",
            transform: "translateY(-4px)",
          },
        }}
      >
        <CardHeader
          title={
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Chip
                label={notification.type}
                size="small"
                color={getTypeColor(notification.type)}
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
              {isNew && (
                <Tooltip title="New notification">
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      color: "#f57f17",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                    }}
                  >
                    <span
                      aria-hidden
                      style={{ fontSize: "0.9rem", marginRight: 6 }}
                    >
                      ★
                    </span>
                    NEW
                  </Box>
                </Tooltip>
              )}
            </Box>
          }
          subheader={
            <Tooltip title={fullDate}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontWeight: 500,
                  cursor: "help",
                }}
              >
                {relativeTime}
              </Typography>
            </Tooltip>
          }
          action={
            isHovered ? (
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onView();
                }}
                title="Mark as viewed"
              >
                <span aria-hidden style={{ fontSize: 14 }}>
                  ✖
                </span>
              </IconButton>
            ) : null
          }
          sx={{
            pb: 1,
            "& .MuiCardHeader-subheader": {
              mt: 0.5,
            },
          }}
        />

        <CardContent sx={{ pt: 0 }}>
          <Typography
            variant="body1"
            sx={{
              fontWeight: isNew ? 600 : 400,
              color: "text.primary",
              mb: 1.5,
              lineHeight: 1.6,
            }}
          >
            {notification.message}
          </Typography>

          <Stack
            direction="row"
            spacing={2}
            sx={{
              mt: 2,
              pt: 1,
              borderTop: "1px solid #f0f0f0",
              fontSize: "0.8rem",
              color: "text.secondary",
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                Type:
              </Typography>
              {" " + notification.type}
            </Box>
            {notification.score !== undefined && (
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  Priority:
                </Typography>
                {" " + notification.score.toFixed(2)}
              </Box>
            )}
          </Stack>

          {isNew && (
            <Typography
              variant="caption"
              sx={{
                display: "block",
                mt: 1,
                color: "primary.main",
                fontWeight: 600,
                textAlign: "right",
              }}
            >
              Click to mark as viewed
            </Typography>
          )}
        </CardContent>
      </Card>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.notification.id === nextProps.notification.id &&
      prevProps.isNew === nextProps.isNew
    );
  },
);

NotificationCard.displayName = "NotificationCard";

export default NotificationCard;
