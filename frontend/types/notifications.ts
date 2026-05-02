/**
 * TypeScript Interfaces for Notification System
 */

/**
 * Core notification object from API
 */
export interface Notification {
  id: string;
  type: "Placement" | "Result" | "Event";
  message: string;
  timestamp: string; // ISO 8601 datetime
  isRead?: boolean;
  viewed?: boolean;
  score?: number; // Optional, from priority calculation
}

/**
 * API Response structure
 */
export interface APIResponse {
  notifications: Notification[];
}

/**
 * Pagination and filter parameters for API
 */
export interface PaginationParams {
  limit?: number; // 1-50, default 20
  page?: number; // 1+, default 1
  notification_type?: "Placement" | "Result" | "Event";
}

/**
 * Notification with frontend-tracked viewing state
 */
export interface NotificationWithViewedState extends Notification {
  viewed: boolean;
}

/**
 * Filter state for UI controls
 */
export interface FilterState {
  topN: number; // 5, 10, 15, 20, 25
  type: "All" | "Placement" | "Result" | "Event";
  page: number; // 1+
  limit?: number; // for all notifications page
}

/**
 * Hook return type for useNotifications
 */
export interface UseNotificationsReturn {
  notifications: Notification[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook return type for useViewedNotifications
 */
export interface UseViewedNotificationsReturn {
  viewed: Set<string>;
  markViewed: (id: string) => void;
  markAllViewed: () => void;
  isNew: (id: string) => boolean;
}

/**
 * Hook return type for useFilters
 */
export interface UseFiltersReturn {
  filters: FilterState;
  setTopN: (n: number) => void;
  setType: (type: string) => void;
  setPage: (p: number) => void;
  setLimit: (l: number) => void;
  reset: () => void;
}

/**
 * Component props interfaces
 */
export interface NotificationCardProps {
  notification: Notification;
  isNew: boolean;
  onView: () => void;
}

export interface NotificationListProps {
  notifications: Notification[];
  viewedSet: Set<string>;
  onMarkViewed: (id: string) => void;
  isLoading?: boolean;
}

export interface PriorityControlsProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  pageType?: "priority" | "all";
}

export interface LoadingSpinnerProps {
  message?: string;
}

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export interface ViewedIndicatorProps {
  isNew: boolean;
}

export interface NavbarProps {
  currentPath?: string;
}

/**
 * API Error type
 */
export interface APIError {
  message: string;
  statusCode?: number;
  retryable: boolean;
}

/**
 * Type guard functions
 */
export const isNotificationType = (
  type: string,
): type is "Placement" | "Result" | "Event" => {
  return ["Placement", "Result", "Event"].includes(type);
};

export const isValidTopN = (n: number): boolean => {
  return [5, 10, 15, 20, 25].includes(n);
};

export const isValidFilterType = (
  type: string,
): type is "All" | "Placement" | "Result" | "Event" => {
  return ["All", "Placement", "Result", "Event"].includes(type);
};

/**
 * Constants for notification types
 */
export const NOTIFICATION_TYPES = {
  PLACEMENT: "Placement" as const,
  RESULT: "Result" as const,
  EVENT: "Event" as const,
} as const;

export const VALID_TOP_N = [5, 10, 15, 20, 25] as const;

export type ValidTopN = (typeof VALID_TOP_N)[number];
