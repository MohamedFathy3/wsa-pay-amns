import { useSyncExternalStore } from "react";
import type { ThemeMode } from "@/shared/config/app.config";
import { themeStore } from "./theme";

export const useTheme = (): ThemeMode =>
  useSyncExternalStore(themeStore.subscribe, themeStore.get, () => "light");
