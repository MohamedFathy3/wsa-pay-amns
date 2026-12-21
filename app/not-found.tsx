import Link from "next/link";
import { appConfig } from "@/shared/config/app.config";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link
        href={appConfig.routes.home}
        className="text-primary-dark font-bold"
      >
        Back to overview
      </Link>
    </main>
  );
}
