"use client";

import { Moon, Sun } from "lucide-react";
import { themeStore } from "./theme";
import { useTheme } from "./use-theme";

export function ThemeToggle() {
  const dark = useTheme() === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={event => {
        const box = event.currentTarget.getBoundingClientRect();
        themeStore.toggle(box.x + box.width / 2, box.y + box.height / 2);
      }}
      className="text-primary-dark hover:bg-primary-soft relative grid size-10 place-items-center rounded-md transition-colors"
    >
      {/* CSS picks the icon, so it is right before React loads. */}
      <Sun
        size={19}
        aria-hidden
        className="col-start-1 row-start-1 transition-[rotate,scale,opacity] duration-300 dark:scale-50 dark:-rotate-90 dark:opacity-0"
      />
      <Moon
        size={19}
        aria-hidden
        className="col-start-1 row-start-1 scale-50 rotate-90 opacity-0 transition-[rotate,scale,opacity] duration-300 dark:scale-100 dark:rotate-0 dark:opacity-100"
      />
    </button>
  );
}
