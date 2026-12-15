"use client";

import { useCallback, useState } from "react";
import { apiRequest } from "@/lib/api";
import { AvailableJob, Feedback, MyDeliveryJob, NextStatus } from "@/lib/types";
import { formatStatus } from "@/lib/utils";

export function useJobActions(onDone: () => Promise<void>) {
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const busy = acceptingId !== null || updatingId !== null;
  const clearFeedback = useCallback(() => setFeedback(null), []);

  const acceptJob = async (jobId: string) => {
    if (busy) return;
    setAcceptingId(jobId);
    setFeedback(null);

    try {
      await apiRequest(`/delivery/${jobId}/accept`, { method: "POST" });
      setFeedback({ type: "success", message: "Delivery job accepted successfully!" });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to accept delivery job",
      });
    } finally {
      await onDone(); // refresh either way so stale jobs disappear
      setAcceptingId(null);
    }
  };

  // COD cash confirmation is sent together with the DELIVERED status
  const updateStatus = async (
    jobId: string,
    status: NextStatus,
    cashCollected = false
  ) => {
    if (busy) return;
    setUpdatingId(jobId);
    setFeedback(null);

    try {
      const res = await apiRequest<{ message?: string }>(`/delivery/${jobId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, cashCollected }),
      });

      setFeedback({
        type: "success",
        message: res.message || `Job status updated to ${formatStatus(status)}.`,
      });
      await onDone();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to update delivery status",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return { acceptingId, updatingId, busy, feedback, clearFeedback, acceptJob, updateStatus };
}