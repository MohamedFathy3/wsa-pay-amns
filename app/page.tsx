/* Ledger Atelier: the entry route resolves to the secure, deliberately uncluttered administrator sign-in. */
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/login");
}
