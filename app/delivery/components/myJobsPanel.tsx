import { ChevronDown, Truck } from "lucide-react";
import { MyDeliveryJob, NextStatus } from "../types";
import MyJobCard from "./myJobCard";
import EmptyState from "./ui/emptyState";
import { JobGridSkeleton } from "./ui/skeleton";

type Props = {
  jobs: MyDeliveryJob[];
  loading: boolean;
  now: number;
  updatingId: string | null;
  busy: boolean;
  onAdvance: (job: MyDeliveryJob, next: NextStatus) => void;
  onBrowseJobs: () => void;
};

export default function MyJobsPanel({
  jobs,
  loading,
  now,
  updatingId,
  busy,
  onAdvance,
  onBrowseJobs,
}: Props) {
  if (loading) return <JobGridSkeleton />;

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={<Truck size={26} />}
        title="No accepted jobs yet"
        description="Accept an available job and it will appear here."
        action={
          <button
            type="button"
            onClick={onBrowseJobs}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Browse available jobs
          </button>
        }
      />
    );
  }

  const active = jobs.filter((job) => job.status !== "DELIVERED");
  const completed = jobs.filter((job) => job.status === "DELIVERED");

  const grid = (list: MyDeliveryJob[]) => (
    <div className="grid gap-5 md:grid-cols-2">
      {list.map((job) => (
        <MyJobCard
          key={job.id}
          job={job}
          now={now}
          updating={updatingId === job.id}
          disabled={busy}
          onAdvance={onAdvance}
        />
      ))}
    </div>
  );

  return (
    <div className="space-y-8">
      {active.length > 0 ? (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
            In progress ({active.length})
          </h2>
          {grid(active)}
        </section>
      ) : (
        <p className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
          All caught up - no jobs in progress.
        </p>
      )}

      {completed.length > 0 && (
        <details className="group" open={active.length === 0}>
          <summary className="mb-3 flex cursor-pointer list-none items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Completed ({completed.length})
            <ChevronDown size={16} className="transition group-open:rotate-180" />
          </summary>
          {grid(completed)}
        </details>
      )}
    </div>
  );
}
