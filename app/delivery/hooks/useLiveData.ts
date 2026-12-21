"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Keeps data fresh without a page reload:
 *  - fetches on mount, then silently re-fetches every `interval` ms
 *  - pauses while the tab is hidden and refreshes the moment it is visible again
 *  - refreshes when the network comes back
 *  - keeps showing the last good data if a refresh fails
 */
export function useLiveData<T>(
    fetcher: () => Promise<T>,
    { interval = 10_000, enabled = true }: { interval?: number; enabled?: boolean } = {}
) {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState("");
    const [lastUpdated, setLastUpdated] = useState<number | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const fetcherRef = useRef(fetcher);
    const mounted = useRef(true);
    const inFlight = useRef(false);
    const queued = useRef(false);

    useEffect(() => {
        fetcherRef.current = fetcher;
    });

    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);

    const load = useCallback(
        async ({ manual = false }: { manual?: boolean } = {}) => {
            if (inFlight.current) {
                // A manual refresh arrived mid-request: run again once it finishes.
                if (manual) queued.current = true;
                return;
            }

            inFlight.current = true;
            if (manual) setRefreshing(true);

            try {
                const result = await fetcherRef.current();
                if (!mounted.current) return;

                // Keep the same reference when nothing changed, so a quiet poll
                // does not re-render the whole dashboard.
                setData((previous) =>
                    previous !== null &&
                        JSON.stringify(previous) === JSON.stringify(result)
                        ? previous
                        : result
                );
                setError("");
                setLastUpdated(Date.now());
            } catch (err) {
                if (!mounted.current) return;
                setError(err instanceof Error ? err.message : "Failed to load data");
            } finally {
                inFlight.current = false;

                if (mounted.current) {
                    setRefreshing(false);

                    if (queued.current) {
                        queued.current = false;
                        void load();
                    }
                }
            }
        },
        []
    );

    useEffect(() => {
        if (!enabled) return;

        void load();

        const visible = () => document.visibilityState === "visible";
        const tick = () => {
            if (visible()) void load();
        };

        const timer = window.setInterval(tick, interval);

        window.addEventListener("focus", tick);
        window.addEventListener("online", tick);
        document.addEventListener("visibilitychange", tick);

        return () => {
            window.clearInterval(timer);
            window.removeEventListener("focus", tick);
            window.removeEventListener("online", tick);
            document.removeEventListener("visibilitychange", tick);
        };
    }, [enabled, interval, load]);

    const refresh = useCallback(() => load({ manual: true }), [load]);

    /** Optimistic local change (e.g. remove a job right after accepting it). */
    const mutate = useCallback((updater: (previous: T) => T) => {
        setData((previous) => (previous === null ? previous : updater(previous)));
    }, []);

    return { data, error, refreshing, lastUpdated, refresh, mutate };
}

/** Re-renders on an interval; used for relative times like "5 min ago". */
export function useNow(intervalMs = 30_000) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
        return () => window.clearInterval(timer);
    }, [intervalMs]);

    return now;
}
