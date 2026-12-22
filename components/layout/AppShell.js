"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, MapPin, Building2, X } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { ROLES } from "@/lib/permissions";
import { cn, formatDateLong, todayISO } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Panel";
import { NAV } from "./nav";

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  return <span className="tabular-nums">{now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>;
}

export function FullScreenLoader() {
  return (
    <div className="grid min-h-screen place-items-center bg-canvas">
      <div className="flex flex-col items-center gap-4">
        <Logo />
        <div className="h-0.5 w-28 overflow-hidden rounded bg-line">
          <div className="h-full w-1/3 animate-[np-load_1s_ease-in-out_infinite] bg-gold-500" />
        </div>
      </div>
      <style>{`@keyframes np-load{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
    </div>
  );
}

function SidebarContent({ role, user, pathname, onNavigate }) {
  const { officeName, postName } = useLookups();
  const scope = role === "staff" ? { icon: Building2, text: officeName(user.officeId) } : role === "security" ? { icon: MapPin, text: postName(user.postId) } : null;
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-5 pb-6">
        <Logo tone="dark" />
      </div>

      <div className="mx-3 mb-4 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2.5">
        <p className="text-[10px] font-semibold tracking-[0.16em] text-gold-500 uppercase">{ROLES[role].label}</p>
        {scope && (
          <p className="mt-1 flex items-start gap-1.5 text-[13px] leading-snug text-white/80">
            <scope.icon size={13} className="mt-0.5 shrink-0 text-white/40" aria-hidden />
            {scope.text}
          </p>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 px-3" aria-label="Main">
        {NAV[role].map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-white/[0.08] text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white",
              )}
            >
              {active && <span className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-gold-500" aria-hidden />}
              <item.icon size={17} strokeWidth={active ? 2.2 : 1.8} aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-5 py-4 text-[11px] leading-relaxed text-white/35">
        National Assembly Complex
        <br />
        Three Arms Zone, Abuja
      </div>
    </div>
  );
}

export function AppShell({ role, children }) {
  const { ready, user, actions } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);

  const allowed = ready && user && user.role === role;

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/");
    else if (user.role !== role) router.replace(ROLES[user.role].home);
  }, [ready, user, role, router]);

  if (!allowed) return <FullScreenLoader />;

  const signOut = () => {
    actions.signOut();
    router.replace("/");
  };

  return (
    <div className="min-h-screen overflow-x-clip lg:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy-900 lg:block print:hidden">
        <SidebarContent role={role} user={user} pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden print:hidden">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setDrawer(false)} />
          <aside className="np-fade-in absolute inset-y-0 left-0 w-72 bg-navy-900">
            <button onClick={() => setDrawer(false)} className="absolute top-5 right-3 rounded p-1.5 text-white/60 hover:text-white" aria-label="Close menu">
              <X size={18} />
            </button>
            <SidebarContent role={role} user={user} pathname={pathname} onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8 print:hidden">
        <button onClick={() => setDrawer(true)} className="-ml-1 rounded-md p-2 text-ink-muted hover:bg-navy-50 lg:hidden" aria-label="Open menu">
          <Menu size={20} />
        </button>
        <div className="hidden text-sm text-ink-muted sm:block">
          <span className="font-medium text-ink">{formatDateLong(todayISO())}</span>
          <span className="mx-2 text-line-strong">|</span>
          <Clock />
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm leading-tight font-semibold text-ink">{user.name}</p>
            <p className="text-xs text-ink-muted">{user.title}</p>
          </div>
          <Avatar name={user.name} size={36} />
          <button onClick={signOut} className="ml-1 flex items-center gap-1.5 rounded-md px-2.5 py-2 text-[13px] font-medium text-ink-muted hover:bg-navy-50 hover:text-ink" title="Sign out">
            <LogOut size={16} aria-hidden />
            <span className="hidden md:inline">Sign out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
    </div>
  );
}
