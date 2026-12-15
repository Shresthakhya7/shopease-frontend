"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { CheckCircle, Package, RefreshCw, Truck } from "lucide-react";

import { useAuth } from "@/context/authContext";

import AvailableJobsPanel from "./availableJobsPanel";
import Alert from "./ui/alert";
import Button from "./ui/button";
import StatCard from "./ui/statCard";
import Tabs from "./ui/tabs";
import { JobGridSkeleton } from "./ui/skeleton";
import { useDeliveryJobs } from "@/hooks/useDeliveryJobs";
import { useJobActions } from "@/hooks/useJobActions";
import { MyDeliveryJob, NextStatus } from "@/lib/types";
import { formatCurrency, getCodInfo } from "@/lib/utils";

// Loaded only when needed
const MyJobsPanel = dynamic(() => import("./myJobsPanel"), {
  loading: () => <JobGridSkeleton />,
});
const ConfirmDialog = dynamic(() => import("./ui/confirmDialog"), { ssr: false });

type TabId = "available" | "mine";

export default function DeliveryDashboard() {
  const { user } = useAuth();
  const { available, mine, loading, refreshing, error, lastUpdated, refresh } =
    useDeliveryJobs();

  const { acceptingId, updatingId, busy, feedback, clearFeedback, acceptJob, updateStatus } =
    useJobActions(refresh);

  const [tab, setTab] = useState<TabId>("available");
  const [pendingDelivery, setPendingDelivery] = useState<MyDeliveryJob | null>(null);

  const activeCount = mine.filter((j) => j.status !== "DELIVERED").length;
  const deliveredCount = mine.length - activeCount;

  const handleAdvance = (job: MyDeliveryJob, next: NextStatus) => {
    // Delivering a job with unpaid COD orders needs an explicit cash confirmation
    if (next === "DELIVERED" && getCodInfo(job).hasPendingCod) {
      setPendingDelivery(job);
      return;
    }
    updateStatus(job.id, next);
  };

  const confirmDelivery = async () => {
    if (!pendingDelivery) return;
    await updateStatus(pendingDelivery.id, "DELIVERED", true);
    setPendingDelivery(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Truck size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Delivery Dashboard</h1>
              <p className="text-sm text-gray-500">
                Welcome, {user?.name || "Delivery Personnel"}
                {lastUpdated && ` · Updated ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
              </p>
            </div>
          </div>

          <Button variant="secondary" onClick={refresh} loading={refreshing}>
            {!refreshing && <RefreshCw size={16} />}
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
        </header>

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <StatCard title="Available jobs" value={available.length} icon={<Package size={22} />} />
          <StatCard title="My active jobs" value={activeCount} icon={<Truck size={22} />} />
          <StatCard title="Delivered" value={deliveredCount} icon={<CheckCircle size={22} />} />
        </div>

        {/* Messages */}
        {feedback && (
          <Alert type={feedback.type} message={feedback.message} onClose={clearFeedback} />
        )}
        {error && <Alert type="error" message={error} onClose={refresh} />}

        {/* Tabs */}
        <Tabs<TabId>
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "available", label: "Available jobs", count: available.length },
            { id: "mine", label: "My jobs", count: mine.length },
          ]}
        />

        {tab === "available" ? (
          <AvailableJobsPanel
            jobs={available}
            loading={loading}
            acceptingId={acceptingId}
            busy={busy}
            onAccept={acceptJob}
          />
        ) : (
          <MyJobsPanel
            jobs={mine}
            loading={loading}
            updatingId={updatingId}
            busy={busy}
            onAdvance={handleAdvance}
          />
        )}
      </div>

      {pendingDelivery && (
        <ConfirmDialog
          title="Confirm cash collection"
          description={
            <>
              Confirm that you handed over the order and collected{" "}
              <strong>{formatCurrency(getCodInfo(pendingDelivery).pendingAmount)}</strong> in
              cash from the customer.
            </>
          }
          confirmLabel="Yes, mark delivered"
          loading={updatingId === pendingDelivery.id}
          onConfirm={confirmDelivery}
          onCancel={() => setPendingDelivery(null)}
        />
      )}
    </div>
  );
}