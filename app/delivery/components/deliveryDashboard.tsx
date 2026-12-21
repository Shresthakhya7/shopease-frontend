"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Banknote, CheckCircle, Package, RefreshCw, Truck } from "lucide-react";

import { useAuth } from "@/context/authContext";

import { useDeliveryJobs } from "../hooks/useDeliveryJobs";
import { useJobActions } from "../hooks/useJobActions";
import { useNow } from "../hooks/useLiveData";
import { MyDeliveryJob, NextStatus } from "../types";
import { cashInHand, formatCurrency, getCodInfo, timeAgo } from "../utils";

import AvailableJobsPanel from "./availableJobsPanel";
import Alert from "./ui/alert";
import Button from "./ui/button";
import StatCard from "./ui/statCard";
import Tabs from "./ui/tabs";
import { ToastProvider, useToast } from "./ui/toast";
import { JobGridSkeleton } from "./ui/skeleton";

// Loaded only when needed
const MyJobsPanel = dynamic(() => import("./myJobsPanel"), {
  loading: () => <JobGridSkeleton />,
});
const ConfirmDialog = dynamic(() => import("./ui/confirmDialog"), { ssr: false });

type TabId = "available" | "mine";

/** "● Live · updated 5s ago" */
function LiveBadge({ lastUpdated, offline }: { lastUpdated: number | null; offline: boolean }) {
  const now = useNow(5_000);

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
        offline
          ? "border-amber-200 bg-amber-50 text-amber-700"
          : "border-green-200 bg-green-50 text-green-700"
      }`}
    >
      <span className="relative flex h-2 w-2">
        {!offline && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
        )}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${
            offline ? "bg-amber-500" : "bg-green-500"
          }`}
        />
      </span>
      {offline ? "Reconnecting..." : "Live"}
      {lastUpdated && (
        <span className="font-normal opacity-80">· {timeAgo(lastUpdated, now)}</span>
      )}
    </span>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const now = useNow(30_000);

  const {
    available,
    mine,
    loading,
    availableLoaded,
    refreshing,
    error,
    hasData,
    lastUpdated,
    refresh,
    mutateAvailable,
    mutateMine,
  } = useDeliveryJobs();

  const [tab, setTab] = useState<TabId>("available");
  const [pendingDelivery, setPendingDelivery] = useState<MyDeliveryJob | null>(null);
  const [newIds, setNewIds] = useState<ReadonlySet<string>>(new Set());

  const goToMine = useCallback(() => setTab("mine"), []);

  const { acceptingId, updatingId, busy, acceptJob, updateStatus } = useJobActions({
    refresh,
    mutateAvailable,
    mutateMine,
    onAccepted: goToMine,
  });

  /* ---- alert the rider when a new job appears ---- */
  const seen = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!availableLoaded) return;

    if (seen.current === null) {
      seen.current = new Set(available.map((job) => job.id));
      return;
    }

    const known = seen.current;
    const fresh = available.filter((job) => !known.has(job.id));
    if (fresh.length === 0) return;

    fresh.forEach((job) => known.add(job.id));
    setNewIds((previous) => new Set([...previous, ...fresh.map((job) => job.id)]));

    toast.info(
      fresh.length === 1
        ? `New delivery job in ${fresh[0].city}`
        : `${fresh.length} new delivery jobs available`
    );
  }, [available, availableLoaded, toast]);

  /* ---- show the number of open jobs in the browser tab ---- */
  useEffect(() => {
    const original = document.title;
    document.title = available.length > 0 ? `(${available.length}) Delivery jobs` : original;

    return () => {
      document.title = original;
    };
  }, [available.length]);

  const changeTab = (next: TabId) => {
    // Leaving the "available" tab counts as having seen the new jobs.
    if (tab === "available" && next !== "available") setNewIds(new Set());
    setTab(next);
  };

  /* ---- derived numbers ---- */
  const { activeCount, deliveredCount, cash } = useMemo(() => {
    const active = mine.filter((job) => job.status !== "DELIVERED").length;

    return {
      activeCount: active,
      deliveredCount: mine.length - active,
      cash: mine.reduce((sum, job) => sum + cashInHand(job), 0),
    };
  }, [mine]);

  const handleAdvance = useCallback(
    (job: MyDeliveryJob, next: NextStatus) => {
      // Delivering a job with unpaid COD orders needs an explicit cash confirmation.
      if (next === "DELIVERED" && getCodInfo(job).hasPendingCod) {
        setPendingDelivery(job);
        return;
      }

      void updateStatus(job.id, next);
    },
    [updateStatus]
  );

  const confirmDelivery = async () => {
    if (!pendingDelivery) return;

    await updateStatus(pendingDelivery.id, "DELIVERED", true);
    setPendingDelivery(null);
  };

  const pendingJob = pendingDelivery
    ? mine.find((job) => job.id === pendingDelivery.id) ?? pendingDelivery
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
        {/* Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 sm:mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Truck size={26} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Delivery Dashboard
              </h1>
              <p className="text-sm text-gray-500">
                Welcome, {user?.name || "Delivery Personnel"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LiveBadge lastUpdated={lastUpdated} offline={!!error} />

            <Button variant="secondary" onClick={refresh} loading={refreshing}>
              {!refreshing && <RefreshCw size={16} />}
              Refresh
            </Button>
          </div>
        </header>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:mb-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          <StatCard title="Available jobs" value={available.length} icon={<Package size={22} />} />
          <StatCard title="My active jobs" value={activeCount} icon={<Truck size={22} />} />
          <StatCard title="Delivered" value={deliveredCount} icon={<CheckCircle size={22} />} />
          <StatCard
            title="Cash to hand over"
            value={formatCurrency(cash)}
            hint="Collected, not yet verified"
            icon={<Banknote size={22} />}
            highlight={cash > 0}
          />
        </div>

        {error && <Alert message={error} hasData={hasData} onRetry={refresh} />}

        <Tabs<TabId>
          value={tab}
          onChange={changeTab}
          tabs={[
            {
              id: "available",
              label: "Available jobs",
              count: available.length,
            },
            {
              id: "mine",
              label: "My jobs",
              count: mine.length,
              pulse: newIds.size > 0,
            },
          ]}
        />

        {tab === "available" ? (
          <AvailableJobsPanel
            jobs={available}
            loading={loading}
            newIds={newIds}
            now={now}
            acceptingId={acceptingId}
            busy={busy}
            onAccept={acceptJob}
          />
        ) : (
          <MyJobsPanel
            jobs={mine}
            loading={loading}
            now={now}
            updatingId={updatingId}
            busy={busy}
            onAdvance={handleAdvance}
            onBrowseJobs={() => changeTab("available")}
          />
        )}
      </div>

      {pendingJob && (
        <ConfirmDialog
          title="Confirm cash collection"
          description={
            <>
              Confirm that you handed over the order and collected{" "}
              <strong>{formatCurrency(getCodInfo(pendingJob).pendingAmount)}</strong> in cash
              from the customer.
            </>
          }
          confirmLabel="Yes, mark delivered"
          loading={updatingId === pendingJob.id}
          onConfirm={confirmDelivery}
          onCancel={() => setPendingDelivery(null)}
        />
      )}
    </div>
  );
}

export default function DeliveryDashboard() {
  return (
    <ToastProvider>
      <Dashboard />
    </ToastProvider>
  );
}
