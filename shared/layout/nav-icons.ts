import {
  BookOpen,
  Coins,
  Building2,
  ChartColumn,
  Globe2,
  Landmark,
  Network,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/shared/config/app.config";

export const navIcons: Record<IconName, LucideIcon> = {
  overview: ChartColumn,
  members: Users,
  ledger: BookOpen,
  bank: Landmark,
  networks: Network,
  instructions: Building2,
  access: ShieldCheck,
  audit: SlidersHorizontal,
  countries: Globe2,
  currencies: Coins,
};
