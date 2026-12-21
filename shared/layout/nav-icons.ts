import {
  BookOpen,
  Building2,
  ChartColumn,
  Globe2,
  Landmark,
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
  instructions: Building2,
  access: ShieldCheck,
  audit: SlidersHorizontal,
  countries: Globe2,
};
