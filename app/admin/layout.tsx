import type { ReactNode } from "react";
import { AdminShell } from "@/features/auth/admin-shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
