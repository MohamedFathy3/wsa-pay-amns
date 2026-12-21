"use client";

import { Toaster } from "sonner";
import { useTheme } from "./use-theme";

export const AppToaster = () => (
  <Toaster theme={useTheme()} position="bottom-right" richColors closeButton />
);
