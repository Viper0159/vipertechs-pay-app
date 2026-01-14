import { useEffect, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";

export interface PollingOptions {
  enabled?: boolean;
  interval?: number; // milliseconds
  maxAttempts?: number;
  onStatusChange?: (oldStatus: string, newStatus: string) => void;
}

/**
 * Custom hook for polling transaction status updates
 * Automatically refetches transaction list at regular intervals
 */
export function useTransactionPolling(options: PollingOptions = {}) {
  const {
    enabled = true,
    interval = 5000, // 5 seconds default
    maxAttempts = 120, // 10 minutes max
  } = options;

  const pollCountRef = useRef(0);
  const previousStatusRef = useRef<Map<number, string>>(new Map());

  const { data: transactions, refetch } = trpc.payment.list.useQuery(
    { limit: 100 },
    {
      refetchInterval: enabled ? interval : false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    }
  );

  // Track status changes and notify
  useEffect(() => {
    if (!transactions) return;

    transactions.forEach((tx) => {
      const previousStatus = previousStatusRef.current.get(tx.id);
      if (previousStatus && previousStatus !== tx.status) {
        options.onStatusChange?.(previousStatus, tx.status);
      }
      previousStatusRef.current.set(tx.id, tx.status);
    });
  }, [transactions, options]);

  // Stop polling if max attempts reached
  useEffect(() => {
    if (!enabled) return;

    const interval_id = setInterval(() => {
      pollCountRef.current++;
      if (pollCountRef.current >= maxAttempts) {
        // Stop polling after max attempts
        pollCountRef.current = 0;
      }
    }, interval);

    return () => clearInterval(interval_id);
  }, [enabled, interval, maxAttempts]);

  const manualRefresh = useCallback(() => {
    pollCountRef.current = 0;
    return refetch();
  }, [refetch]);

  return {
    transactions,
    refetch: manualRefresh,
    isPolling: enabled,
    pollCount: pollCountRef.current,
  };
}


