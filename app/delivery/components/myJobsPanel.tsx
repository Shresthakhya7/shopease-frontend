import { MyDeliveryJob, NextStatus } from "../../../lib/types";
import { Truck } from "lucide-react";
import MyJobCard from "./myJobCard";
import EmptyState from "./ui/emptyState";
import { JobGridSkeleton } from "./ui/skeleton";

type Props = {
  jobs: MyDeliveryJob[];
  loading: boolean;
  updatingId: string | null;
  busy: boolean;
  onAdvance: (job: MyDeliveryJob, next: NextStatus) => void;
};

export default function MyJobsPanel({ jobs, loading, updatingId, busy, onAdvance }: Props) {
  if (loading) return <JobGridSkeleton />;

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={<Truck size={26} />}
        title="No accepted jobs"
        description="Accept an available job to see it here."
      />
    );
  }

  const active = jobs.filter((j) => j.status !== "DELIVERED");
  const completed = jobs.filter((j) => j.status === "DELIVERED");

  const renderGrid = (list: MyDeliveryJob[]) => (
    <div className="grid gap-5 md:grid-cols-2">
      {list.map((job) => (
        <MyJobCard
          key={job.id}
          job={job}
          updating={updatingId === job.id}
          disabled={busy}
          onAdvance={onAdvance}
        />
      ))}
    </div>
  );

  return (
    <div className="space-y-8">
      {active.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
            In progress ({active.length})
          </h2>
          {renderGrid(active)}
        </section>
      )}

      {completed.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Completed ({completed.length})
          </h2>
          {renderGrid(completed)}
        </section>
      )}
    </div>
  );
}