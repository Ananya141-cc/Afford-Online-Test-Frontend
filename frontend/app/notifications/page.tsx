"use client";

import React, { useState } from "react";
import { Box, Typography, Pagination, Stack, Alert } from "@mui/material";
import PriorityControls from "@/components/PriorityControls";
import NotificationList from "@/components/NotificationList";
import { LoadingSpinner, ErrorBoundary } from "@/components/LoadingSpinner";
import {
  useNotifications,
  useFilters,
  useViewedNotifications,
} from "@/hooks/useNotifications";
import { FilterState } from "@/types/notifications";

export default function AllNotificationsPage() {
  const { filters, setType, setLimit, setPage } = useFilters({
    topN: 10,
    type: "All",
    page: 1,
    limit: 20,
  });

  const params = {
    limit: filters.limit,
    page: filters.page,
    ...(filters.type !== "All" && { notification_type: filters.type as any }),
  };

  const { notifications, loading, error, refetch } = useNotifications(
    params,
    false,
  );
  const { viewed, markViewed } = useViewedNotifications();

  const handleFilterChange = (newFilters: FilterState) => {
    if (newFilters.type !== filters.type) setType(newFilters.type);
    if (newFilters.limit !== filters.limit) setLimit(newFilters.limit || 20);
    if (newFilters.page !== filters.page) setPage(newFilters.page);
  };

  return (
    <ErrorBoundary>
      <Box>
        {/* Page Header */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            All Notifications
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Browse all campus notifications with filtering options
          </Typography>
        </Box>

        {/* Filters */}
        <PriorityControls
          filters={filters}
          onFiltersChange={handleFilterChange}
          pageType="all"
        />

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Loading State */}
        {loading && <LoadingSpinner message="Loading notifications..." />}

        {/* Notifications List */}
        {!loading && (
          <NotificationList
            notifications={notifications}
            viewedSet={viewed}
            onMarkViewed={markViewed}
          />
        )}

        {/* Pagination */}
        {!loading && notifications.length > 0 && (
          <Stack sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
            <Pagination
              count={Math.ceil(100 / (filters.limit || 20))} // Estimate total pages
              page={filters.page}
              onChange={(_, page) => setPage(page)}
              color="primary"
              size="large"
            />
          </Stack>
        )}
      </Box>
    </ErrorBoundary>
  );
}
