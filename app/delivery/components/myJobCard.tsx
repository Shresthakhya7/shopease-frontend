import { memo } from "react";
import { Banknote, CheckCircle, MapPin, Navigation, Phone, User } from "lucide-react";
import { MyDeliveryJob, NextStatus } from "../types";
import {
  formatCurrency,
  formatStatus,
  getCodInfo,
  mapsUrl,
  NEXT_ACTION,
  timeAgo,
} from "../utils";
import CodStatus from "./codStatus";
import OrderList from "./orderList";
import StatusStepper from "./statusStepper";
import Badge from "./ui/badge";
import Button from "./ui/button";

type Props = {
  job: MyDeliveryJob;
  now: number;
  updating: boolean;
  disabled: boolean;
  onAdvance: (job: MyDeliveryJob, next: NextStatus) => void;
};

const quickLink =
  "inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50";

function MyJobCard({ job, now, updating, disabled, onAdvance }: Props) {
  const { hasCod, hasPendingCod, pendingAmount } = getCodInfo(job);
  const delivered = job.status === "DELIVERED";
  const next = job.status === "DELIVERED" ? null : NEXT_ACTION[job.status];

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-sm ${
        delivered ? "border-gray-200" : "border-blue-200"
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-gray-900">Job #{job.id.slice(-8)}</h3>
          {job.acceptedAt && (
            <p className="mt-0.5 text-xs text-gray-400">
              Accepted {timeAgo(job.acceptedAt, now)}
            </p>
          )}
        </div>

        <Badge tone={delivered ? "green" : "blue"}>{formatStatus(job.status)}</Badge>
      </div>

      <StatusStepper status={job.status} />

      <ul className="mt-5 space-y-3 text-sm text-gray-700">
        <li className="flex items-center gap-2">
          <User size={17} className="shrink-0 text-gray-400" />
          {job.fullName}
        </li>
        <li className="flex items-start gap-2">
          <MapPin size={17} className="mt-0.5 shrink-0 text-gray-400" />
          {job.address}, {job.city}
        </li>
      </ul>

      {!delivered && (
        <div className="mt-4 flex gap-3">
          <a href={`tel:${job.phone}`} className={quickLink}>
            <Phone size={16} />
            Call
          </a>
          <a
            href={mapsUrl(job.address, job.city)}
            target="_blank"
            rel="noopener noreferrer"
            className={quickLink}
          >
            <Navigation size={16} />
            Directions
          </a>
        </div>
      )}

      {!delivered && hasPendingCod && (
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          <Banknote size={20} className="shrink-0" />
          <span>
            Collect <strong>{formatCurrency(pendingAmount)}</strong> in cash on delivery
          </span>
        </div>
      )}

      <OrderList orders={job.orders} />

      {next && (
        <Button
          fullWidth
          className="mt-5 py-3"
          loading={updating}
          disabled={disabled}
          onClick={() => onAdvance(job, next.status)}
        >
          {updating ? "Updating..." : next.label}
        </Button>
      )}

      {delivered && hasCod && <CodStatus job={job} />}

      {delivered && !hasCod && (
        <div className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">
          <p className="flex items-center gap-2 font-medium">
            <CheckCircle size={17} /> Delivery completed
          </p>
          <p className="mt-1">No cash collection was required for this job.</p>
        </div>
      )}
    </article>
  );
}

export default memo(MyJobCard);
