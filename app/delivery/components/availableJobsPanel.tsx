import { Truck } from "lucide-react";
import { AvailableJob } from "../types";
import AvailableJobCard from "./availableJobCard";
import EmptyState from "./ui/emptyState";
import { JobGridSkeleton } from "./ui/skeleton";

type Props = {
  jobs: AvailableJob[];
  loading: boolean;
  newIds: ReadonlySet<string>;
  now: number;
  acceptingId: string | null;
  busy: boolean;
  onAccept: (id: string) => void;
};

export default function AvailableJobsPanel({
  jobs,
  loading,
  newIds,
  now,
  acceptingId,
  busy,
  onAccept,
}: Props) {
  if (loading) return <JobGridSkeleton />;

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={<Truck size={26} />}
        title="No available jobs right now"
        description="Stay on this page - new jobs show up here the moment they are posted."
      />
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {jobs.map((job) => (
        <AvailableJobCard
          key={job.id}
          job={job}
          isNew={newIds.has(job.id)}
          now={now}
          accepting={acceptingId === job.id}
          disabled={busy}
          onAccept={onAccept}
        />
      ))}
    </div>
  );
}
