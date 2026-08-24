/* Ledger Atelier: a persistent operational edge lets finance teams move through the system without losing context. */
import { AdminConsole } from "@/components/admin-console";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AdminConsole>{children}</AdminConsole>;
}
