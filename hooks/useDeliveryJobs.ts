"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { AvailableJob, MyDeliveryJob } from "@/lib/types";

const POLL_MS = 30_000;

export function useDeliveryJobs() {
  const [available, setAvailable] = useState<AvailableJob[]>([]);
  const [mine, setMine] = useState<MyDeliveryJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchAll = useCallback(async () => {
    const [a, m] = await Promise.allSettled([
      apiRequest<{ jobs: AvailableJob[] }>("/delivery/available"),
      apiRequest<{ jobs: MyDeliveryJob[] }>("/delivery/my-jobs"),
    ]);

    if (a.status === "fulfilled") {
      setAvailable(a.value.jobs || []);
      setError("");
    } else {
      setError(
        a.reason instanceof Error
          ? a.reason.message
          : "Failed to fetch available jobs"
      );
    }

    if (m.status === "fulfilled") {
      setMine(m.value.jobs || []);
    } else {
      console.error("Failed to fetch my delivery jobs:", m.reason);
    }

    setLastUpdated(new Date());
    setLoading(false);
    setRefreshing(false);
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAll();
  }, [fetchAll]);

  // Initial load + background polling (paused while the tab is hidden)
  useEffect(() => {
    fetchAll();

    const tick = () => {
      if (document.visibilityState === "visible") fetchAll();
    };

    const id = setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [fetchAll]);

  return { available, mine, loading, refreshing, error, lastUpdated, refresh };
}