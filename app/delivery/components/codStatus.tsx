import { MyDeliveryJob } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { CheckCircle } from "lucide-react";


export default function CodStatus({ job }: { job: MyDeliveryJob}) {
  if (!job.cashCollectedAt) {
    return (
      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        No cash collection confirmation is recorded for this job. Please contact the
        administrator to resolve this.
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border bg-gray-50 p-4 text-sm">
      <h4 className="font-semibold text-gray-900">COD Cash Collection</h4>

      <p className="mt-2 flex items-center gap-2 font-medium text-green-700">
        <CheckCircle size={16} /> Cash collection confirmed
      </p>

      <dl className="mt-2 space-y-1 text-gray-600">
        <div>Collected: {formatDateTime(job.cashCollectedAt)}</div>
        <div>
          Admin verification:{" "}
          <span className={job.cashVerifiedAt ? "font-medium text-green-700" : "font-medium text-amber-600"}>
            {job.cashVerifiedAt ? "Verified" : "Awaiting verification"}
          </span>
        </div>
        {job.cashVerifiedAt && <div>Verified: {formatDateTime(job.cashVerifiedAt)}</div>}
      </dl>
    </div>
  );
}