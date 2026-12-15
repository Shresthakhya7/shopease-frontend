import { DeliveryStatus } from "@/lib/types";
import { STATUS_STEPS } from "@/lib/utils";
import { Check } from "lucide-react";


export default function StatusStepper({ status }: { status: DeliveryStatus }) {
  const current = STATUS_STEPS.findIndex((s) => s.key === status);
  const allDone = status === "DELIVERED";

  return (
    <ol className="flex items-start" aria-label="Delivery progress">
      {STATUS_STEPS.map((step, i) => {
        const done = i < current || allDone;
        const active = i === current && !allDone;

        return (
          <li key={step.key} className="flex flex-1 items-start last:flex-none">
            <div className="flex w-14 flex-col items-center gap-1">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${
                  done
                    ? "bg-blue-600 text-white"
                    : active
                    ? "bg-blue-600 text-white ring-4 ring-blue-100"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {done ? <Check size={13} /> : i + 1}
              </span>
              <span
                className={`text-center text-[10px] leading-tight ${
                  done || active ? "font-medium text-gray-800" : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>

            {i < STATUS_STEPS.length - 1 && (
              <span
                className={`mt-3 h-0.5 flex-1 ${i < current || allDone ? "bg-blue-600" : "bg-gray-200"}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}