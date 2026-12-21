import { redirect } from "next/navigation";

/** Not used; next.config.ts redirects first. This folder can be deleted. */
export default function Page() {
  redirect("/admin/bank-accounts");
}
