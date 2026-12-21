"use client";

import { useCallback, useRef, useState } from "react";
import { apiRequest } from "@/lib/api";
import { AvailableJob, MyDeliveryJob, NextStatus } from "../types";
import { formatStatus } from "../utils";
import { useToast } from "../components/ui/toast";

type Options = {
    refresh: () => Promise<void>;
    mutateAvailable: (updater: (jobs: AvailableJob[]) => AvailableJob[]) => void;
    mutateMine: (updater: (jobs: MyDeliveryJob[]) => MyDeliveryJob[]) => void;
    onAccepted?: () => void;
};

/**
 * Accept / advance a delivery job.
 * The UI updates immediately (optimistic); the server response is then
 * re-fetched so the screen always ends up matching the backend.
 */
export function useJobActions({
    refresh,
    mutateAvailable,
    mutateMine,
    onAccepted,
}: Options) {
    const toast = useToast();

    const [acceptingId, setAcceptingId] = useState<string | null>(null);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    // Guards against double taps without changing callback identity.
    const busyRef = useRef(false);

    const acceptJob = useCallback(
        async (jobId: string) => {
            if (busyRef.current) return;

            busyRef.current = true;
            setAcceptingId(jobId);

            try {
                await apiRequest(`/delivery/${jobId}/accept`, { method: "POST" });

                mutateAvailable((jobs) => jobs.filter((job) => job.id !== jobId));
                toast.success("Job accepted! It's now in My jobs.");
                onAccepted?.();
            } catch (err) {
                // Most common cause: another rider accepted it first.
                toast.error(
                    err instanceof Error ? err.message : "Failed to accept delivery job"
                );
            } finally {
                busyRef.current = false;
                setAcceptingId(null);
                void refresh();
            }
        },
        [mutateAvailable, onAccepted, refresh, toast]
    );

    const updateStatus = useCallback(
        async (jobId: string, status: NextStatus, cashCollected = false) => {
            if (busyRef.current) return false;

            busyRef.current = true;
            setUpdatingId(jobId);

            mutateMine((jobs) =>
                jobs.map((job) =>
                    job.id === jobId
                        ? {
                            ...job,
                            status,
                            cashCollectedAt:
                                cashCollected && !job.cashCollectedAt
                                    ? new Date().toISOString()
                                    : job.cashCollectedAt,
                        }
                        : job
                )
            );

            try {
                const response = await apiRequest<{ message?: string }>(
                    `/delivery/${jobId}/status`,
                    {
                        method: "PATCH",
                        body: JSON.stringify({ status, cashCollected }),
                    }
                );

                toast.success(
                    response.message || `Job marked as ${formatStatus(status).toLowerCase()}.`
                );

                return true;
            } catch (err) {
                toast.error(
                    err instanceof Error ? err.message : "Failed to update delivery status"
                );

                return false;
            } finally {
                busyRef.current = false;
                setUpdatingId(null);
                // Success or failure: show what the server actually has.
                void refresh();
            }
        },
        [mutateMine, refresh, toast]
    );

    return {
        acceptingId,
        updatingId,
        busy: acceptingId !== null || updatingId !== null,
        acceptJob,
        updateStatus,
    };
}
