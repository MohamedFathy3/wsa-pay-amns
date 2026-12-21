import type { CSSProperties } from "react";
import { formatMoney } from "@/shared/lib/money";

const label = (day: string) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function ActivityChart({
  data,
  currency,
}: {
  data: { day: string; value: number }[];
  currency: string;
}) {
  const max = Math.max(...data.map(item => item.value), 1);
  return (
    <ul className="group/chart mt-6 flex justify-around gap-2">
      {data.map(({ day, value }, index) => (
        <li
          // Keyed by position so bars glide to their new height when the
          // currency changes instead of being replaced.
          key={index}
          tabIndex={0}
          aria-label={`${label(day)}: ${formatMoney(value, currency)}`}
          className="group/bar relative min-w-0 flex-1 rounded pt-1 text-center text-[11px] transition-opacity duration-200 group-hover/chart:opacity-45 hover:opacity-100!"
        >
          <div
            aria-hidden
            className="bg-ink text-surface pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 translate-y-1 rounded-md px-3 py-2 whitespace-nowrap opacity-0 shadow-lg transition-[opacity,translate] duration-150 group-hover/bar:translate-y-0 group-hover/bar:opacity-100 group-focus-visible/bar:translate-y-0 group-focus-visible/bar:opacity-100"
          >
            <b className="block text-[13px] tabular-nums">
              {formatMoney(value, currency)}
            </b>
            {label(day)}
          </div>
          <p className="mb-2.5 font-bold tabular-nums">
            {compact.format(value)}
          </p>
          <div className="bg-track mx-auto flex h-[150px] w-full max-w-12 items-end overflow-hidden rounded-t">
            <div
              className="bg-chart h-(--bar) w-full rounded-t transition-[height] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] starting:h-0"
              style={
                {
                  "--bar": `${Math.max((value / max) * 100, 1)}%`,
                  transitionDelay: `${index * 70}ms`,
                } as CSSProperties
              }
            />
          </div>
          <p className="text-muted mt-3">{label(day)}</p>
        </li>
      ))}
    </ul>
  );
}
