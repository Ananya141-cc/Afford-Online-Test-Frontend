/**
 * useNotifications Hook
 * Manages fetching and caching notifications with error handling
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchAllNotifications,
  fetchPriorityNotifications,
} from "@/services/api";
import {
  Notification,
  PaginationParams,
  UseNotificationsReturn,
} from "@/types/notifications";

interface CacheEntry {
  data: Notification[];
  timestamp: number;
}

// Cache with 5-minute TTL
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const notificationCache = new Map<string, CacheEntry>();

function getCacheKey(params: PaginationParams): string {
  return JSON.stringify({
    limit: params.limit || 20,
    page: params.page || 1,
    type: params.notification_type || "all",
  });
}

export const useNotifications = (
  params: PaginationParams = {},
  isPriority: boolean = false,
): UseNotificationsReturn => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const cacheKeyRef = useRef<string>("");

  const fetchData = useCallback(async () => {
    const cacheKey = getCacheKey(params);
    cacheKeyRef.current = cacheKey;

    // Check cache first
    const cached = notificationCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log("Using cached notifications");
      setNotifications(cached.data);
      setLoading(false);
      setError(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      let data: Notification[];
      if (isPriority) {
        data = await fetchPriorityNotifications(params.limit || 10);
      } else {
        data = await fetchAllNotifications(params);
      }

      if (cacheKeyRef.current === cacheKey) {
        setNotifications(data);
        // Cache the result
        notificationCache.set(cacheKey, {
          data,
          timestamp: Date.now(),
        });
      }
    } catch (err) {
      if (cacheKeyRef.current === cacheKey) {
        const message =
          err instanceof Error ? err.message : "Failed to fetch notifications";
        setError(message);
        setNotifications([]);
      }
    } finally {
      if (cacheKeyRef.current === cacheKey) {
        setLoading(false);
      }
    }
  }, [params, isPriority]);

  useEffect(() => {
    // Debounce the fetch call
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      fetchData();
    }, 100);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [fetchData]);

  const refetch = useCallback(async () => {
    // Clear cache for this key
    notificationCache.delete(cacheKeyRef.current);
    await fetchData();
  }, [fetchData]);

  return {
    notifications,
    loading,
    error,
    refetch,
  };
};

/**
 * useViewedNotifications Hook
 * Manages viewed/read state using localStorage
 */

export const useViewedNotifications = (): ReturnType<
  typeof useViewedNotifications
> => {
  const [viewed, setViewed] = useState<Set<string>>(new Set());
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("viewed_notification_ids");
      if (stored) {
        const array = JSON.parse(stored);
        setViewed(new Set(array));
      }
    } catch (err) {
      console.error(
        "Failed to load viewed notifications from localStorage",
        err,
      );
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage whenever viewed changes
  useEffect(() => {
    if (!isHydrated) return;

    try {
      const array = Array.from(viewed);
      localStorage.setItem("viewed_notification_ids", JSON.stringify(array));
    } catch (err) {
      console.error("Failed to save viewed notifications to localStorage", err);
    }
  }, [viewed, isHydrated]);

  const markViewed = useCallback((id: string) => {
    setViewed((prev) => {
      const newSet = new Set(prev);
      newSet.add(id);
      return newSet;
    });
  }, []);

  const markAllViewed = useCallback((ids: string[]) => {
    setViewed((prev) => {
      const newSet = new Set(prev);
      ids.forEach((id) => newSet.add(id));
      return newSet;
    });
  }, []);

  const isNew = useCallback((id: string): boolean => !viewed.has(id), [viewed]);

  return {
    viewed,
    markViewed,
    markAllViewed,
    isNew,
  };
};

/**
 * useFilters Hook
 * Manages filter state for UI controls
 */

import {
  FilterState,
  isValidTopN,
  isValidFilterType,
  UseFiltersReturn,
} from "@/types/notifications";

export const useFilters = (
  initialState?: Partial<FilterState>,
): UseFiltersReturn => {
  const defaultFilters: FilterState = {
    topN: 10,
    type: "All",
    page: 1,
    limit: 20,
  };

  const [filters, setFilters] = useState<FilterState>({
    ...defaultFilters,
    ...(initialState && initialState),
  });

  const setTopN = useCallback((n: number) => {
    if (isValidTopN(n)) {
      setFilters((prev) => ({ ...prev, topN: n }));
    } else {
      console.warn(`Invalid topN value: ${n}. Using default 10.`);
      setFilters((prev) => ({ ...prev, topN: 10 }));
    }
  }, []);

  const setType = useCallback((type: string) => {
    if (isValidFilterType(type)) {
      setFilters((prev) => ({ ...prev, type }));
    } else {
      console.warn(`Invalid type: ${type}. Using All.`);
      setFilters((prev) => ({ ...prev, type: "All" }));
    }
  }, []);

  const setPage = useCallback((p: number) => {
    if (p >= 1) {
      setFilters((prev) => ({ ...prev, page: p }));
    } else {
      console.warn(`Invalid page: ${p}. Using 1.`);
      setFilters((prev) => ({ ...prev, page: 1 }));
    }
  }, []);

  const setLimit = useCallback((l: number) => {
    if (l >= 1 && l <= 50) {
      setFilters((prev) => ({ ...prev, limit: l }));
    } else {
      console.warn(`Invalid limit: ${l}. Using 20.`);
      setFilters((prev) => ({ ...prev, limit: 20 }));
    }
  }, []);

  const reset = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  return {
    filters,
    setTopN,
    setType,
    setPage,
    setLimit,
    reset,
  };
};
