import { AvailableJob } from "../../../lib/types";
import { Truck } from "lucide-react";
import AvailableJobCard from "./availableJobCard";
import EmptyState from "./ui/emptyState";
import { JobGridSkeleton } from "./ui/skeleton";


type Props = {
  jobs: AvailableJob[];
  loading: boolean;
  acceptingId: string | null;
  busy: boolean;
  onAccept: (id: string) => void;
};

export default function AvailableJobsPanel({ jobs, loading, acceptingId, busy, onAccept }: Props) {
  if (loading) return <JobGridSkeleton />;

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={<Truck size={26} />}
        title="No available jobs"
        description="New jobs appear here automatically. We check every 30 seconds."
      />
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {jobs.map((job) => (
        <AvailableJobCard
          key={job.id}
          job={job}
          accepting={acceptingId === job.id}
          disabled={busy}
          onAccept={onAccept}
        />
      ))}
    </div>
  );
}