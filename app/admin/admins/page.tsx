import type { Metadata } from "next";
import { AdminsPage } from "@/features/admins/admins-page";

export const metadata: Metadata = { title: "Admin access" };

export default function Page() {
  return <AdminsPage />;
}
