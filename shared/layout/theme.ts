import { appConfig, type ThemeMode } from "@/shared/config/app.config";

const { storageKey, light, dark } = appConfig.theme;

const variables = (colors: Record<string, string>) =>
  Object.entries(colors)
    .map(([name, value]) => `--app-${name}:${value}`)
    .join(";");

/** Paper stays light even when the screen is dark. */
export const themeCss = [
  `:root{color-scheme:light;${variables(light)}}`,
  `@media screen{:root[data-theme="dark"]{color-scheme:dark;${variables(dark)}}}`,
].join("");

/** Runs before the first paint: saved choice first, then the device setting. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem(${JSON.stringify(storageKey)})}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

const listeners = new Set<() => void>();

function apply(mode: ThemeMode) {
  document.documentElement.dataset.theme = mode;
  listeners.forEach(notify => notify());
}

export const themeStore = {
  get: (): ThemeMode =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",

  subscribe(notify: () => void) {
    // Keeps other open tabs in the same mode.
    const onStorage = ({ key, newValue }: StorageEvent) => {
      if (key === storageKey && (newValue === "light" || newValue === "dark"))
        apply(newValue);
    };
    listeners.add(notify);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(notify);
      window.removeEventListener("storage", onStorage);
    };
  },

  /** Switches mode with a circle that opens from the given point. */
  toggle(x: number, y: number) {
    const next = themeStore.get() === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // Private browsing: the choice lasts until the tab closes.
    }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !document.startViewTransition) {
      apply(next);
      return;
    }
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    );
    document
      .startViewTransition(() => apply(next))
      .ready.then(() =>
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0 at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 450,
            easing: "ease-in-out",
            pseudoElement: "::view-transition-new(root)",
          }
        )
      )
      // Skipped when toggled again quickly; the mode itself is already set.
      .catch(() => undefined);
  },
};
