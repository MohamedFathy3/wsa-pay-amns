"use client";

/* Admin topbar: global search, help, notification, and profile affordances. */
import { Bell, ChevronDown, CircleHelp, Menu, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

export function AdminTopbar({ onOpenMenu }: { onOpenMenu: () => void }) { const router = useRouter(); const { admin } = useAuth(); return <header className="topbar"><button className="icon-button mobile-menu" onClick={onOpenMenu} aria-label="Open navigation"><Menu size={21} /></button><div className="global-search"><Search size={17} /><input placeholder="Search members, transactions or records" aria-label="Global search" /></div><div className="top-actions"><button className="top-icon" aria-label="Help"><CircleHelp size={19} /></button><button className="top-icon notification" aria-label="Notifications"><Bell size={19} /><i /></button><button className="profile-button" onClick={() => router.push("/admin/admins")}><span>{String(admin?.name ?? "A").slice(0, 1).toUpperCase()}</span><div><b>{String(admin?.name ?? "Administrator")}</b><small>Administration</small></div><ChevronDown size={15} /></button></div></header>; }
