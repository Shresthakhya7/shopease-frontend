import { memo } from "react";
import { Clock, MapPin, Navigation, Package } from "lucide-react";
import { AvailableJob } from "../types";
import { mapsUrl, timeAgo } from "../utils";
import Badge from "./ui/badge";
import Button from "./ui/button";

type Props = {
  job: AvailableJob;
  isNew: boolean;
  now: number;
  accepting: boolean;
  disabled: boolean;
  onAccept: (id: string) => void;
};

function AvailableJobCard({ job, isNew, now, accepting, disabled, onAccept }: Props) {
  const orders = job._count.orders;

  return (
    <article
      className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
        isNew ? "border-blue-300 ring-2 ring-blue-100" : "border-gray-200"
      }`}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-gray-900">Job #{job.id.slice(-8)}</h3>

        <div className="flex items-center gap-2">
          {isNew && <Badge tone="blue">New</Badge>}
          <Badge tone="green">Available</Badge>
        </div>
      </div>

      <ul className="flex-1 space-y-3 text-sm text-gray-600">
        <li className="flex items-start gap-2">
          <MapPin size={17} className="mt-0.5 shrink-0 text-gray-400" />
          <span>
            {job.address}, {job.city}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <Package size={17} className="text-gray-400" />
          {orders} {orders === 1 ? "order" : "orders"}
        </li>
        <li className="flex items-center gap-2">
          <Clock size={17} className="text-gray-400" />
          Posted {timeAgo(job.createdAt, now)}
        </li>
      </ul>

      <div className="mt-5 flex gap-3">
        <a
          href={mapsUrl(job.address, job.city)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <Navigation size={16} />
          Map
        </a>

        <Button
          fullWidth
          loading={accepting}
          disabled={disabled}
          onClick={() => onAccept(job.id)}
        >
          {accepting ? "Accepting..." : "Accept job"}
        </Button>
      </div>
    </article>
  );
}

export default memo(AvailableJobCard);
