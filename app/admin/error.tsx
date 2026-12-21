"use client";

import { Failed } from "@/shared/ui/states";

export default function AdminError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return <Failed error={error} onRetry={reset} />;
}
