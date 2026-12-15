import { MyDeliveryJob, NextStatus } from "@/lib/types";
import { formatCurrency, formatStatus, getCodInfo, mapsUrl, NEXT_ACTION } from "@/lib/utils";
import { Banknote, CheckCircle, MapPin, Phone, User } from "lucide-react";
import CodStatus from "./codStatus";
import OrderList from "./orderList";
import StatusStepper from "./statusStepper";
import Badge from "./ui/badge";
import Button from "./ui/button";

type Props = {
    job: MyDeliveryJob;
    updating: boolean;
    disabled: boolean;
    onAdvance: (job: MyDeliveryJob, next: NextStatus) => void;
};

export default function MyJobCard({ job, updating, disabled, onAdvance }: Props) {
    const { hasCod, hasPendingCod, pendingAmount } = getCodInfo(job);
    const { status } = job;
    const delivered = status === "DELIVERED";
    const next = delivered ? null : NEXT_ACTION[status];

    return (
        <article className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-semibold text-gray-900">Job #{job.id.slice(-8)}</h3>
                <Badge tone={delivered ? "green" : "blue"}>{formatStatus(job.status)}</Badge>
            </div>

            <StatusStepper status={job.status} />

            <ul className="mt-5 space-y-3 text-sm text-gray-700">
                <li className="flex items-center gap-2">
                    <User size={17} className="text-gray-400" />
                    {job.fullName}
                </li>
                <li className="flex items-center gap-2">
                    <Phone size={17} className="text-gray-400" />
                    <a href={`tel:${job.phone}`} className="font-medium text-blue-600 hover:underline">
                        {job.phone}
                    </a>
                </li>
                <li className="flex items-start gap-2">
                    <MapPin size={17} className="mt-0.5 shrink-0 text-gray-400" />
                    <span>
                        {job.address}, {job.city}{" "}
                        <a
                            href={mapsUrl(job.address, job.city)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:underline"
                        >
                            (Directions)
                        </a>
                    </span>
                </li>
            </ul>

            {/* Cash to collect, shown prominently before delivery */}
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
                    <p className="mt-1">No COD cash collection was required for this job.</p>
                </div>
            )}
        </article>
    );
}