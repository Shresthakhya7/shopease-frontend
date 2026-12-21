export default function StatCard({
  title,
  value,
  icon,
  hint,
  highlight = false,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  hint?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm sm:p-5 ${
        highlight ? "border-amber-200 bg-amber-50/40" : "border-gray-200"
      }`}
    >
      <div
        className={`rounded-xl p-3 ${
          highlight ? "bg-amber-100 text-amber-700" : "bg-blue-50 text-blue-600"
        }`}
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-gray-500">{title}</p>
        <p className="truncate text-xl font-bold text-gray-900 sm:text-2xl">{value}</p>
        {hint && <p className="truncate text-xs text-gray-400">{hint}</p>}
      </div>
    </div>
  );
}
