import { notFound } from "next/navigation";

/** Unknown admin addresses. Real pages have their own folders. */
export default function UnknownAdminPage() {
  notFound();
}
