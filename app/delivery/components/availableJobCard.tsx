import { AvailableJob } from "@/lib/types";
import { formatDate, mapsUrl } from "@/lib/utils";
import { Clock, MapPin, Package } from "lucide-react";
import Badge from "./ui/badge";
import Button from "./ui/button";

type Props = {
    job: AvailableJob;
    accepting: boolean;
    disabled: boolean;
    onAccept: (id: string) => void;
};

export default function AvailableJobCard({ job, accepting, disabled, onAccept }: Props) {
    const orders = job._count.orders;

    return (
        <article className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Job #{job.id.slice(-8)}</h3>
                <Badge tone="green">Available</Badge>
            </div>

            <ul className="flex-1 space-y-3 text-sm text-gray-600">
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
                            (View map)
                        </a>
                    </span>
                </li>
                <li className="flex items-center gap-2">
                    <Package size={17} className="text-gray-400" />
                    {orders} {orders === 1 ? "order" : "orders"}
                </li>
                <li className="flex items-center gap-2">
                    <Clock size={17} className="text-gray-400" />
                    Created {formatDate(job.createdAt)}
                </li>
            </ul>

            <Button
                fullWidth
                className="mt-5"
                loading={accepting}
                disabled={disabled}
                onClick={() => onAccept(job.id)}
            >
                {accepting ? "Accepting..." : "Accept Delivery Job"}
            </Button>
        </article>
    );
}