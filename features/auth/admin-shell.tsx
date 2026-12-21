"use client";

import clsx from "clsx";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { LogOut, Menu, RefreshCw, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { appConfig } from "@/shared/config/app.config";
import { BrandLogo } from "@/shared/layout/brand-logo";
import { ThemeToggle } from "@/shared/layout/theme-toggle";
import { navIcons } from "@/shared/layout/nav-icons";
import { Button } from "@/shared/ui/button";
import { Loading } from "@/shared/ui/states";
import { useAuth } from "./auth.hooks";

const { brand, navigation, routes } = appConfig;

function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const { admin, logout } = useAuth();
  return (
    <>
      <div className="bg-navy flex h-[106px] shrink-0 flex-col justify-center px-7">
        <BrandLogo className="h-[30px] w-auto self-start" />
        <span className="mt-3 text-[10px] tracking-[0.3em] text-navy-muted uppercase">
          {brand.area}
        </span>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3.5 py-7">
        {navigation.map(group => (
          <div key={group.title} className="mb-5">
            <p className="text-muted mb-3 px-3 text-[11px] font-bold tracking-[0.13em] uppercase">
              {group.title}
            </p>
            {group.items.map(item => {
              const Icon = navIcons[item.icon];
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "before:bg-primary relative mb-1.5 flex before:absolute before:-left-3.5 before:h-6 before:w-1 before:rounded-r before:transition-transform before:duration-300 min-h-12 items-center gap-3 rounded-md px-4 text-[13px] font-bold transition-colors",
                    active
                      ? "bg-primary-soft text-primary-dark before:scale-y-100"
                      : "text-label hover:bg-hover before:scale-y-0"
                  )}
                >
                  <Icon size={18} aria-hidden /> {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="border-line mx-[18px] shrink-0 border-t px-2 py-5">
        <p className="truncate text-[13px] font-bold">{admin?.name}</p>
        <p className="text-muted mt-1.5 text-[11px]">{admin?.role}</p>
        <Button
          variant="ghost"
          small
          className="mt-3"
          icon={<LogOut size={15} />}
          onClick={() => void logout()}
        >
          Sign out
        </Button>
      </div>
    </>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const client = useQueryClient();
  const fetching = useIsFetching() > 0;
  const { status, admin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (status === "guest") router.replace(routes.login);
  }, [router, status]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) =>
      event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);

  if (status !== "signed-in") return <Loading label="Opening workspace…" />;

  return (
    <div className="min-h-dvh lg:pl-[248px]">
      {menuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 animate-fade lg:hidden"
        />
      )}
      <aside
        id="main-menu"
        className={clsx(
          "border-line fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col bg-surface border-r transition-[translate,visibility] duration-300 ease-out lg:visible lg:translate-x-0",
          !menuOpen && "invisible -translate-x-full"
        )}
      >
        <Sidebar onNavigate={() => setMenuOpen(false)} />
      </aside>
      <header className="border-line flex h-[76px] items-center justify-between gap-3 bg-surface border-b px-4 sm:px-9">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="main-menu"
            onClick={() => setMenuOpen(open => !open)}
            className="rounded-md p-2 lg:hidden"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <BrandLogo tone="surface" className="h-5 w-auto sm:hidden" />
          <p className="hidden text-[13px] sm:block">
            <b className="text-sm">{brand.name}</b>
            <span className="text-muted"> / {brand.workspace}</span>
          </p>
        </div>
        <div className="flex items-center gap-1 sm:gap-3">
          <ThemeToggle />
          <span className="bg-primary-soft text-muted hidden rounded px-2.5 py-1.5 text-[13px] font-semibold sm:block">
            {admin.role}
          </span>
          <Button
            variant="ghost"
            disabled={fetching}
            icon={
              <RefreshCw
                size={16}
                className={clsx(fetching && "animate-spin")}
              />
            }
            onClick={() => void client.invalidateQueries()}
          >
            Refresh
          </Button>
        </div>
      </header>
      <main className="mx-auto min-h-[calc(100dvh-140px)] max-w-[1500px] px-4 py-9 sm:px-9">
        {children}
      </main>
      <footer className="border-line text-muted border-t px-4 py-6 text-[11px] sm:px-[52px]">
        {brand.name} · {brand.area}
      </footer>
    </div>
  );
}
