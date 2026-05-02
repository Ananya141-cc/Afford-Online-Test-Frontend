"use client";

import React from "react";
import { Box, Typography, Alert, Grid } from "@mui/material";
import PriorityControls from "@/components/PriorityControls";
import NotificationList from "@/components/NotificationList";
import { LoadingSpinner, ErrorBoundary } from "@/components/LoadingSpinner";
import {
  useNotifications,
  useFilters,
  useViewedNotifications,
} from "@/hooks/useNotifications";
import { FilterState } from "@/types/notifications";

export default function PriorityInboxPage() {
  const { filters, setTopN, setType } = useFilters({
    topN: 10,
    type: "All",
    page: 1,
  });

  const params = {
    limit: filters.topN,
    ...(filters.type !== "All" && { notification_type: filters.type as any }),
  };

  const { notifications, loading, error, refetch } = useNotifications(
    params,
    true, // isPriority
  );
  const { viewed, markViewed } = useViewedNotifications();

  const handleFilterChange = (newFilters: FilterState) => {
    if (newFilters.topN !== filters.topN) setTopN(newFilters.topN);
    if (newFilters.type !== filters.type) setType(newFilters.type);
  };

  const newCount = notifications.filter((n) => !viewed.has(n.id)).length;

  return (
    <ErrorBoundary>
      <Box>
        {/* Page Header */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            ⭐ Priority Inbox
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Top {filters.topN} most important notifications ranked by priority
            and recency
          </Typography>
        </Box>

        {/* Summary Card */}
        {!loading && (
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Box
                sx={{
                  backgroundColor: "primary.light",
                  color: "white",
                  p: 2,
                  borderRadius: 2,
                  textAlign: "center",
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {notifications.length}
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 500 }}>
                  Total Notifications
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box
                sx={{
                  backgroundColor: "warning.main",
                  color: "white",
                  p: 2,
                  borderRadius: 2,
                  textAlign: "center",
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {newCount}
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 500 }}>
                  New/Unread
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box
                sx={{
                  backgroundColor: "success.main",
                  color: "white",
                  p: 2,
                  borderRadius: 2,
                  textAlign: "center",
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {notifications.length - newCount}
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 500 }}>
                  Viewed
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box
                sx={{
                  backgroundColor: "secondary.main",
                  color: "white",
                  p: 2,
                  borderRadius: 2,
                  textAlign: "center",
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {filters.topN}
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 500 }}>
                  Showing Top
                </Typography>
              </Box>
            </Grid>
          </Grid>
        )}

        {/* Filters */}
        <PriorityControls
          filters={filters}
          onFiltersChange={handleFilterChange}
          pageType="priority"
        />

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={refetch}>
            {error} - Click to retry
          </Alert>
        )}

        {/* Loading State */}
        {loading && (
          <LoadingSpinner message="Loading priority notifications..." />
        )}

        {/* Notifications List */}
        {!loading && (
          <NotificationList
            notifications={notifications}
            viewedSet={viewed}
            onMarkViewed={markViewed}
          />
        )}

        {/* Info Box */}
        {!loading && notifications.length > 0 && (
          <Box
            sx={{
              mt: 4,
              p: 2,
              backgroundColor: "info.light",
              color: "white",
              borderRadius: 2,
              textAlign: "center",
            }}
          >
            <Typography variant="body2">
              💡 Notifications are automatically prioritized by type (Placements
              &gt; Results &gt; Events) and sorted by recency. Your viewed
              status is saved locally.
            </Typography>
          </Box>
        )}
      </Box>
    </ErrorBoundary>
  );
}
