import clsx from "clsx";
import type { Network } from "./network.model";

const initials = (name: string) =>
  name
    .replace(/\(.*\)/, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join("")
    .toUpperCase();

/** Network logo (or initials) with its name. */
export function NetworkBadge({
  network,
  large,
}: {
  network: Network | null;
  large?: boolean;
}) {
  if (!network) return <span className="text-muted">No network</span>;
  const size = large ? "size-10 text-xs" : "size-7 text-[10px]";
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      {network.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={network.logo}
          alt=""
          className={clsx(
            size,
            "border-line bg-surface shrink-0 rounded-md border object-contain p-0.5"
          )}
        />
      ) : (
        <span
          aria-hidden
          className={clsx(
            size,
            "bg-primary-soft text-primary-dark grid shrink-0 place-items-center rounded-md font-bold"
          )}
        >
          {initials(network.name)}
        </span>
      )}
      <span className={clsx("min-w-0 break-words", large && "font-bold")}>
        {network.name}
      </span>
    </span>
  );
}
