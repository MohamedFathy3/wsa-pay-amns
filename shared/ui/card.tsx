import clsx from "clsx";
import type { ReactNode } from "react";

export function Card({
  title,
  aside,
  className,
  children,
}: {
  title?: string;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={clsx(
        "border-line min-w-0 rounded-lg border bg-surface p-4 sm:p-[26px]",
        className
      )}
    >
      {(title || aside) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {title && (
            <h2 className="text-[19px] font-bold tracking-tight">{title}</h2>
          )}
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}
