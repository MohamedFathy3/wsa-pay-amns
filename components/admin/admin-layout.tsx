"use client";

/* Admin layout: composes session guard, navigation, topbar, and responsive workspace without owning child page logic. */
import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { AdminSidebar } from "./sidebar";
import { AdminTopbar } from "./topbar";
import { useAdminSessionGuard } from "./use-admin-session-guard";

export function AdminConsole({ children }: { children: React.ReactNode }) { const loading = useAdminSessionGuard(); const [menuOpen, setMenuOpen] = useState(false); if (loading) return <div className="boot-state"><LoaderCircle className="spin" size={24} /> Establishing secure session…</div>; return <div className="app-frame"><AdminSidebar /><div className="workspace"><AdminTopbar onOpenMenu={() => setMenuOpen(true)} /><main className="page-content">{children}</main></div>{menuOpen && <div className="mobile-overlay" onMouseDown={() => setMenuOpen(false)}><div onMouseDown={(event) => event.stopPropagation()}><AdminSidebar mobile onClose={() => setMenuOpen(false)} /></div></div>}</div>; }
