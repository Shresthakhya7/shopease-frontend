"use client";

import { useCallback, useMemo } from "react";
import { apiRequest } from "@/lib/api";
import { AvailableJob, MyDeliveryJob } from "../types";
import { STATUS_RANK } from "../utils";
import { useLiveData } from "./useLiveData";

const fetchAvailable = async () =>
    (await apiRequest<{ jobs: AvailableJob[] }>("/delivery/available")).jobs ?? [];

const fetchMine = async () =>
    (await apiRequest<{ jobs: MyDeliveryJob[] }>("/delivery/my-jobs")).jobs ?? [];

/**
 * Live available + assigned jobs.
 * Available jobs are polled quickly (other riders can grab them),
 * assigned jobs a little slower (admin verification, status changes).
 */
export function useDeliveryJobs() {
    const availableQuery = useLiveData<AvailableJob[]>(fetchAvailable, { interval: 8_000 });
    const mineQuery = useLiveData<MyDeliveryJob[]>(fetchMine, { interval: 12_000 });

    const available = useMemo(
        () =>
            [...(availableQuery.data ?? [])].sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            ),
        [availableQuery.data]
    );

    const mine = useMemo(
        () =>
            [...(mineQuery.data ?? [])].sort(
                (a, b) =>
                    STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
                    new Date(b.acceptedAt ?? 0).getTime() -
                    new Date(a.acceptedAt ?? 0).getTime()
            ),
        [mineQuery.data]
    );

    const { refresh: refreshAvailable, mutate: mutateAvailable } = availableQuery;
    const { refresh: refreshMine, mutate: mutateMine } = mineQuery;

    const refresh = useCallback(
        async () => {
            await Promise.all([refreshAvailable(), refreshMine()]);
        },
        [refreshAvailable, refreshMine]
    );

    const lastUpdated = Math.max(
        availableQuery.lastUpdated ?? 0,
        mineQuery.lastUpdated ?? 0
    );

    return {
        available,
        mine,
        /** true until the first response (or error) for both lists */
        loading:
            availableQuery.data === null &&
            mineQuery.data === null &&
            !availableQuery.error &&
            !mineQuery.error,
        availableLoaded: availableQuery.data !== null,
        refreshing: availableQuery.refreshing || mineQuery.refreshing,
        error: availableQuery.error || mineQuery.error,
        hasData: availableQuery.data !== null || mineQuery.data !== null,
        lastUpdated: lastUpdated || null,
        refresh,
        mutateAvailable,
        mutateMine,
    };
}
