import type { ReactNode } from "react";

/** Next.js remounts a template on navigation, which replays the entrance. */
export default function AdminTemplate({ children }: { children: ReactNode }) {
  return <div className="animate-page">{children}</div>;
}
