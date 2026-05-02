/**
 * NotificationList Component
 * Container for displaying multiple notifications
 */

"use client";

import React from "react";
import { Box, Typography, EmptyState, CircularProgress } from "@mui/material";
import { Notification, NotificationListProps } from "@/types/notifications";
import NotificationCard from "./NotificationCard";

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  viewedSet,
  onMarkViewed,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          py: 8,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!notifications || notifications.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          py: 8,
          textAlign: "center",
        }}
      >
        <Typography
          variant="h5"
          sx={{ color: "text.secondary", mb: 1, fontWeight: 600 }}
        >
          No Notifications Found
        </Typography>
        <Typography variant="body2" sx={{ color: "text.disabled" }}>
          There are no notifications to display. Check back later!
        </Typography>
      </Box>
    );
  }

  const newCount = notifications.filter((n) => !viewedSet.has(n.id)).length;

  return (
    <Box>
      {/* Summary */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
          pb: 2,
          borderBottom: "2px solid #e0e0e0",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Notifications ({notifications.length})
        </Typography>
        {newCount > 0 && (
          <Typography
            variant="body2"
            sx={{
              backgroundColor: "#f57f17",
              color: "white",
              px: 2,
              py: 0.5,
              borderRadius: 2,
              fontWeight: 600,
            }}
          >
            {newCount} new
          </Typography>
        )}
      </Box>

      {/* Notification Cards */}
      <Box>
        {notifications.map((notification) => (
          <NotificationCard
            key={notification.id}
            notification={notification}
            isNew={!viewedSet.has(notification.id)}
            onView={() => onMarkViewed(notification.id)}
          />
        ))}
      </Box>
    </Box>
  );
};

export default NotificationList;
