/**
 * API Service for Notification System
 * Handles all communication with backend API
 */

import axios, {
  AxiosInstance,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import {
  APIResponse,
  Notification,
  PaginationParams,
  APIError,
} from "@/types/notifications";

// API Configuration
const API_BASE_URL = "http://localhost:5000";
const API_TIMEOUT = 15000; // 15 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

/**
 * Create axios instance with interceptors
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - log outgoing requests
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] API Request:`, {
      method: config.method,
      url: config.url,
      params: config.params,
    });
    return config;
  },
  (error) => {
    console.error("Request interceptor error:", error);
    return Promise.reject(error);
  },
);

// Response interceptor - log responses and handle errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] API Response:`, {
      status: response.status,
      dataLength: response.data?.notifications?.length || 0,
    });
    return response;
  },
  (error: AxiosError) => {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] API Error:`, {
      status: error.response?.status,
      statusText: error.response?.statusText,
      message: error.message,
    });
    return Promise.reject(error);
  },
);

/**
 * Retry logic for failed requests
 */
async function retryRequest<T>(
  fn: () => Promise<T>,
  retries = MAX_RETRIES,
  delay = RETRY_DELAY,
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0) {
      console.warn(
        `Retrying request (${MAX_RETRIES - retries + 1}/${MAX_RETRIES})...`,
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
      return retryRequest(fn, retries - 1, delay * 2); // Exponential backoff
    }
    throw error;
  }
}

/**
 * Fetch all notifications with pagination and filtering
 */
export const fetchAllNotifications = async (
  params: PaginationParams = {},
): Promise<Notification[]> => {
  try {
    const response = await retryRequest(() =>
      apiClient.get<APIResponse>("/notifications", {
        params: {
          limit: params.limit || 20,
          page: params.page || 1,
          ...(params.notification_type && {
            type: params.notification_type,
          }),
        },
      }),
    );

    return response.data.notifications || [];
  } catch (error) {
    const apiError = handleAPIError(error);
    console.error("Failed to fetch all notifications:", apiError);
    return []; // Return empty array on failure
  }
};

/**
 * Fetch priority notifications (top N)
 * Backend returns already prioritized notifications
 */
export const fetchPriorityNotifications = async (
  topN: number = 10,
): Promise<Notification[]> => {
  try {
    const response = await retryRequest(() =>
      apiClient.get<APIResponse>("/notifications/priority", {
        params: {
          topN,
        },
      }),
    );

    return response.data.notifications || [];
  } catch (error) {
    const apiError = handleAPIError(error);
    console.error("Failed to fetch priority notifications:", apiError);
    return [];
  }
};

/**
 * Calculate notification priority score (client-side)
 * Mirrors backend calculation
 */
function calculateNotificationScore(notification: Notification): number {
  // Type weights
  const typeWeights: Record<string, number> = {
    Placement: 3,
    Result: 2,
    Event: 1,
  };

  const typeWeight = typeWeights[notification.type] || 1;

  // Recency score (0-10 scale)
  const now = new Date().getTime();
  const notificationTime = new Date(notification.timestamp).getTime();
  const ageMinutes = (now - notificationTime) / (1000 * 60);
  const recencyScore = Math.max(0, 10 - ageMinutes / 10);

  // Final score
  return typeWeight * 10 + recencyScore;
}

/**
 * Format timestamp to relative time
 */
export const formatTimeAgo = (timestamp: string): string => {
  const now = new Date().getTime();
  const notificationTime = new Date(timestamp).getTime();
  const ageMs = now - notificationTime;

  const ageMinutes = Math.floor(ageMs / (1000 * 60));
  const ageHours = Math.floor(ageMinutes / 60);
  const ageDays = Math.floor(ageHours / 24);

  if (ageDays > 0) return `${ageDays}d ago`;
  if (ageHours > 0) return `${ageHours}h ago`;
  if (ageMinutes > 0) return `${ageMinutes}m ago`;
  return "just now";
};

/**
 * Format full timestamp to readable date
 */
export const formatFullDate = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Error handling utility
 */
function handleAPIError(error: unknown): APIError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const message =
      error.response?.statusText || error.message || "Unknown API error";

    // Determine if error is retryable
    const retryable =
      status === 408 || // Request Timeout
      status === 429 || // Too Many Requests
      status === 500 || // Server Error
      status === 502 || // Bad Gateway
      status === 503 || // Service Unavailable
      status === 504; // Gateway Timeout

    return {
      message,
      statusCode: status,
      retryable,
    };
  }

  return {
    message: "Network error or unknown error occurred",
    retryable: true,
  };
}

/**
 * Get user-friendly error message
 */
export const getUserFriendlyErrorMessage = (error: APIError): string => {
  if (error.statusCode === 401) {
    return "Authentication failed. Please log in again.";
  }
  if (error.statusCode === 404) {
    return "Resource not found.";
  }
  if (error.statusCode === 429) {
    return "Too many requests. Please try again later.";
  }
  if (error.statusCode && error.statusCode >= 500) {
    return "Server error. Please try again later.";
  }
  if (!error.statusCode) {
    return "Network connection error. Please check your internet.";
  }

  return error.message || "An unexpected error occurred.";
};

/**
 * Batch fetch (if needed for efficiency)
 */
export const batchFetchNotifications = async (
  params: PaginationParams[],
  batchSize: number = 3,
): Promise<Notification[]> => {
  const results: Notification[] = [];

  for (let i = 0; i < params.length; i += batchSize) {
    const batch = params.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map((p) => fetchAllNotifications(p)),
    );

    results.push(...batchResults.flat());
  }

  return results;
};

export default apiClient;
