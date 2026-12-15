const tones = {
    green: "bg-green-100 text-green-700",
    blue: "bg-blue-100 text-blue-700",
    amber: "bg-amber-100 text-amber-700",
    red: "bg-red-100 text-red-700",
    gray: "bg-gray-100 text-gray-700",
  } as const;
  
  export type Tone = keyof typeof tones;
  
  export default function Badge({
    tone = "gray",
    children,
  }: {
    tone?: Tone;
    children: React.ReactNode;
  }) {
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
      >
        {children}
      </span>
    );
  }