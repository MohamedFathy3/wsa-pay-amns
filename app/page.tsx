import { redirect } from "next/navigation";
import { appConfig } from "@/shared/config/app.config";

export default function Home() {
  redirect(appConfig.routes.home);
}
