"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Live data without WebSockets.
 *
 * - loads on mount, then silently re-fetches every `interval` ms (no loading flash)
 * - pauses while the browser tab is hidden, refreshes instantly when you come back
 * - refreshes when the network reconnects
 * - `invalidateLive("orders")` forces any hook using that key to refresh right now
 * - keeps the last good data if a background refresh fails
 */

const INVALIDATE_EVENT = "admin:invalidate";

export function invalidateLive(...keys: string[]) {
    if (typeof window === "undefined") return;

    window.dispatchEvent(
        new CustomEvent<string[]>(INVALIDATE_EVENT, { detail: keys })
    );
}

type Options = {
    /** Polling interval in ms. Default 10s. */
    interval?: number;
    /** Set false to pause (e.g. when the tab is not visible). */
    enabled?: boolean;
};

export function useLiveData<T>(
    key: string,
    fetcher: () => Promise<T>,
    { interval = 10_000, enabled = true }: Options = {}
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
        async ({
            manual = false,
            queue = false,
        }: { manual?: boolean; queue?: boolean } = {}) => {
            if (inFlight.current) {
                // A mutation happened while a request was running: that response may
                // be stale, so run once more as soon as it finishes.
                if (queue) queued.current = true;
                return;
            }

            inFlight.current = true;
            if (manual) setRefreshing(true);

            try {
                const result = await fetcherRef.current();
                if (!mounted.current) return;

                setData(result);
                setError("");
                setLastUpdated(Date.now());
            } catch (err) {
                if (!mounted.current) return;

                setError(
                    err instanceof Error ? err.message : "Failed to load data"
                );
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

        const isVisible = () => document.visibilityState === "visible";

        const poll = window.setInterval(() => {
            if (isVisible()) void load();
        }, interval);

        const wake = () => {
            if (isVisible()) void load();
        };

        const onInvalidate = (event: Event) => {
            const keys = (event as CustomEvent<string[]>).detail;

            if (!keys?.length || keys.includes(key)) {
                void load({ queue: true });
            }
        };

        window.addEventListener("focus", wake);
        window.addEventListener("online", wake);
        document.addEventListener("visibilitychange", wake);
        window.addEventListener(INVALIDATE_EVENT, onInvalidate);

        return () => {
            window.clearInterval(poll);
            window.removeEventListener("focus", wake);
            window.removeEventListener("online", wake);
            document.removeEventListener("visibilitychange", wake);
            window.removeEventListener(INVALIDATE_EVENT, onInvalidate);
        };
    }, [enabled, interval, key, load]);

    const refresh = useCallback(() => load({ manual: true, queue: true }), [load]);

    /** Optimistic local update (e.g. remove a row immediately after delete). */
    const mutate = useCallback((updater: (previous: T) => T) => {
        setData((previous) =>
            previous === null ? previous : updater(previous)
        );
    }, []);

    return {
        data,
        error,
        /** true only until the very first response (or error) arrives */
        loading: data === null && error === "",
        refreshing,
        lastUpdated,
        refresh,
        mutate,
    };
}

/** Re-renders on an interval – used for "updated 5s ago" labels. */
export function useNow(intervalMs = 5000) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
        return () => window.clearInterval(timer);
    }, [intervalMs]);

    return now;
}
