/**
 * PriorityControls Component
 * Filter controls for notifications
 */

"use client";

import React from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ButtonGroup,
  Button,
  Typography,
  Paper,
  useMediaQuery,
  useTheme,
  Stack,
} from "@mui/material";
import { PriorityControlsProps, FilterState } from "@/types/notifications";

export const PriorityControls: React.FC<PriorityControlsProps> = ({
  filters,
  onFiltersChange,
  pageType = "priority",
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleTopNChange = (topN: number) => {
    onFiltersChange({
      ...filters,
      topN,
    });
  };

  const handleTypeChange = (type: string) => {
    onFiltersChange({
      ...filters,
      type: type as any,
      page: 1, // Reset to first page
    });
  };

  const handleLimitChange = (limit: number) => {
    onFiltersChange({
      ...filters,
      limit,
      page: 1,
    });
  };

  const topNOptions = [5, 10, 15, 20, 25];
  const typeOptions = ["All", "Placement", "Result", "Event"];
  const limitOptions = [10, 20, 30, 50];

  return (
    <Paper
      elevation={1}
      sx={{
        p: { xs: 2, sm: 3 },
        mb: 3,
        backgroundColor: "background.paper",
        borderRadius: 2,
      }}
    >
      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          mb: 2,
          color: "text.primary",
        }}
      >
        Filters & Controls
      </Typography>

      <Stack
        spacing={3}
        direction={{ xs: "column", sm: "row" }}
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        {/* Type Filter */}
        <FormControl
          size="small"
          sx={{
            minWidth: { xs: "100%", sm: 200 },
          }}
        >
          <InputLabel>Notification Type</InputLabel>
          <Select
            value={filters.type}
            onChange={(e) => handleTypeChange(e.target.value)}
            label="Notification Type"
          >
            {typeOptions.map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Top N Selector (Priority Page Only) */}
        {pageType === "priority" && (
          <Box sx={{ flex: 1, minWidth: { xs: "100%", sm: "auto" } }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                mb: 1,
                color: "text.secondary",
              }}
            >
              Show Top:
            </Typography>
            <ButtonGroup
              variant="outlined"
              size="small"
              aria-label="top N selector"
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 0.5,
              }}
            >
              {topNOptions.map((n) => (
                <Button
                  key={n}
                  onClick={() => handleTopNChange(n)}
                  variant={filters.topN === n ? "contained" : "outlined"}
                  sx={{
                    minWidth: "50px",
                  }}
                >
                  {n}
                </Button>
              ))}
            </ButtonGroup>
          </Box>
        )}

        {/* Limit Selector (All Notifications Page Only) */}
        {pageType === "all" && (
          <FormControl
            size="small"
            sx={{
              minWidth: { xs: "100%", sm: 150 },
            }}
          >
            <InputLabel>Results Per Page</InputLabel>
            <Select
              value={filters.limit || 20}
              onChange={(e) => handleLimitChange(e.target.value as number)}
              label="Results Per Page"
            >
              {limitOptions.map((limit) => (
                <MenuItem key={limit} value={limit}>
                  {limit}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </Stack>

      {/* Active Filters Summary */}
      <Box
        sx={{
          mt: 2,
          pt: 2,
          borderTop: "1px solid #e0e0e0",
          display: "flex",
          flexWrap: "wrap",
          gap: 1,
          alignItems: "center",
        }}
      >
        <Typography
          variant="caption"
          sx={{ fontWeight: 600, color: "text.secondary" }}
        >
          Active:
        </Typography>
        {filters.type !== "All" && (
          <Box
            sx={{
              backgroundColor: "primary.light",
              color: "white",
              px: 1.5,
              py: 0.5,
              borderRadius: 1,
              fontSize: "0.8rem",
              fontWeight: 600,
            }}
          >
            Type: {filters.type}
          </Box>
        )}
        {pageType === "priority" && (
          <Box
            sx={{
              backgroundColor: "secondary.light",
              color: "white",
              px: 1.5,
              py: 0.5,
              borderRadius: 1,
              fontSize: "0.8rem",
              fontWeight: 600,
            }}
          >
            Top {filters.topN}
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default PriorityControls;
