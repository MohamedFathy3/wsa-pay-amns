import { useEffect, useState } from "react";
import { appConfig } from "@/shared/config/app.config";

export function useDebounced<T>(value: T): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(
      () => setDebounced(value),
      appConfig.cache.searchDelayMs
    );
    return () => clearTimeout(timer);
  }, [value]);
  return debounced;
}
