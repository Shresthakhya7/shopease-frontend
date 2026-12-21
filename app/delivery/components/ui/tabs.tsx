type Tab<T extends string> = { id: T; label: string; count?: number; pulse?: boolean };

type Props<T extends string> = {
  tabs: Tab<T>[];
  value: T;
  onChange: (id: T) => void;
};

export default function Tabs<T extends string>({ tabs, value, onChange }: Props<T>) {
  return (
    <div role="tablist" className="mb-6 flex w-full rounded-xl bg-gray-100 p-1 sm:inline-flex sm:w-auto">
      {tabs.map((tab) => {
        const active = tab.id === value;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition sm:flex-none ${
              active ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            {tab.label}

            {typeof tab.count === "number" && (
              <span
                className={`relative rounded-full px-2 py-0.5 text-xs ${
                  active ? "bg-blue-100 text-blue-700" : "bg-gray-200 text-gray-600"
                }`}
              >
                {tab.count}
                {tab.pulse && !active && (
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                )}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
