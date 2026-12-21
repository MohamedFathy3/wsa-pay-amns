import type { ReactNode } from "react";

export type Detail = [label: string, value: ReactNode];

export const DetailList = ({ items }: { items: Detail[] }) => (
  <dl>
    {items.map(([label, value]) => (
      <div
        key={label}
        className="border-line grid grid-cols-[110px_1fr] gap-3 border-b py-[11px] text-xs sm:grid-cols-[163px_1fr]"
      >
        <dt className="text-muted">{label}</dt>
        <dd className="min-w-0 break-words">{value || "—"}</dd>
      </div>
    ))}
  </dl>
);
