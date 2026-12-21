import { CheckCircle, Clock } from "lucide-react";
import { MyDeliveryJob } from "../types";
import { formatDateTime } from "../utils";

export default function CodStatus({ job }: { job: MyDeliveryJob }) {
  if (!job.cashCollectedAt) {
    return (
      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        No cash collection confirmation is recorded for this job. Please contact the
        administrator to resolve this.
      </div>
    );
  }

  const verified = !!job.cashVerifiedAt;

  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm">
      <h4 className="font-semibold text-gray-900">COD cash collection</h4>

      <ul className="mt-3 space-y-2 text-gray-600">
        <li className="flex items-center gap-2 font-medium text-green-700">
          <CheckCircle size={16} />
          Collected {formatDateTime(job.cashCollectedAt)}
        </li>

        <li
          className={`flex items-center gap-2 font-medium ${
            verified ? "text-green-700" : "text-amber-600"
          }`}
        >
          {verified ? <CheckCircle size={16} /> : <Clock size={16} />}
          {verified
            ? `Verified by admin ${formatDateTime(job.cashVerifiedAt!)}`
            : "Waiting for admin to verify the cash"}
        </li>
      </ul>
    </div>
  );
}
