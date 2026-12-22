"use client";

import type { ComponentProps } from "react";
import { Select } from "@/shared/ui/field";
import { useNetworkOptions } from "./network.hooks";

/** Select of active networks. `emptyLabel` is the first option. */
export function NetworkSelect({
  emptyLabel = "All networks",
  ...props
}: ComponentProps<"select"> & { emptyLabel?: string }) {
  const networks = useNetworkOptions();
  return (
    <Select {...props}>
      <option value="">
        {networks.isPending
          ? "Loading…"
          : networks.isError
            ? "Networks could not load"
            : emptyLabel}
      </option>
      {networks.data?.map(network => (
        <option key={network.id} value={network.id}>
          {network.name}
        </option>
      ))}
    </Select>
  );
}
