"use client";

import {
  keepPreviousData,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ApiError } from "@/shared/api/api-error";
import { appConfig } from "@/shared/config/app.config";

const createClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: appConfig.cache.staleMs,
        gcTime: appConfig.cache.keepMs,
        // Retry once, and only when the network or the server failed.
        retry: (count, error) =>
          count < 1 &&
          error instanceof ApiError &&
          (error.status === 0 || error.status >= 500),
      },
      mutations: { retry: false },
    },
  });

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

/** For paged lists: keep the old page visible while the next one loads. */
export const pagedQuery = { placeholderData: keepPreviousData } as const;
