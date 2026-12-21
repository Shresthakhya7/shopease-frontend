import { Check } from "lucide-react";
import { DeliveryStatus } from "../types";
import { STATUS_STEPS } from "../utils";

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
            <div className="flex w-16 flex-col items-center gap-1">
              <span
                aria-current={active ? "step" : undefined}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  done
                    ? "bg-blue-600 text-white"
                    : active
                    ? "bg-blue-600 text-white ring-4 ring-blue-100"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {done ? <Check size={14} /> : i + 1}
              </span>
              <span
                className={`text-center text-[11px] leading-tight ${
                  done || active ? "font-medium text-gray-800" : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>

            {i < STATUS_STEPS.length - 1 && (
              <span
                className={`mt-3.5 h-0.5 flex-1 transition-colors ${
                  i < current || allDone ? "bg-blue-600" : "bg-gray-200"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
