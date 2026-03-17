"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useI18n, LOCALES } from "@/i18n";
import Link from "next/link";
import {
  Calendar, Scissors, Users, BarChart3,
  Settings, LogOut, Menu, X, Clock
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, locale, setLocale } = useI18n();
  const [authed, setAuthed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminLocales = LOCALES.filter(l => ["en", "km", "zh"].includes(l.code));

  const NAV = [
    { href: "/admin/dashboard", icon: BarChart3, label: t("admin.stats")     },
    { href: "/admin/bookings",  icon: Calendar,  label: t("admin.bookings")  },
    { href: "/admin/services",  icon: Scissors,  label: t("admin.services")  },
    { href: "/admin/barbers",   icon: Users,     label: t("admin.barbers")   },
    { href: "/admin/schedules", icon: Clock,     label: t("admin.schedules") },
    { href: "/admin/settings",  icon: Settings,  label: t("admin.settings")  },
  ];

  useEffect(() => {
    if (pathname === "/admin") { setAuthed(true); return; }
    const ok = localStorage.getItem("admin_auth") === "true";
    if (!ok) router.push("/admin");
    else setAuthed(true);
  }, [pathname, router]);

  const logout = () => {
    localStorage.removeItem("admin_auth");
    router.push("/admin");
  };

  if (!authed) return null;
  if (pathname === "/admin") return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#111] flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-60 bg-[#1a1a1a] border-r border-[rgba(201,150,58,0.15)] flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        {/* Logo */}
        <div className="p-6 border-b border-[rgba(201,150,58,0.15)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#c9963a] rounded flex items-center justify-center">
              <Scissors className="w-5 h-5 text-[#1a1a1a]" />
            </div>
            <div>
              <div className="font-heading text-[10px] tracking-[0.2em] uppercase text-[#c9963a]">Western</div>
              <div className="font-display text-base font-bold text-[#f5f0e8] leading-tight">Admin Panel</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded text-sm transition-all ${
                pathname === href
                  ? "bg-[rgba(201,150,58,0.15)] text-[#c9963a] border border-[rgba(201,150,58,0.3)]"
                  : "text-[rgba(245,240,232,0.6)] hover:text-[#f5f0e8] hover:bg-[rgba(255,255,255,0.05)]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="font-heading tracking-wide uppercase text-xs">{label}</span>
            </Link>
          ))}
        </nav>

        {/* Language switcher */}
        <div className="px-4 pb-3 pt-2 border-t border-[rgba(201,150,58,0.1)]">
          <div className="font-heading text-[10px] tracking-widest uppercase text-[rgba(245,240,232,0.35)] mb-2">
            {t("admin.language")}
          </div>
          <div className="flex gap-1">
            {adminLocales.map(l => (
              <button
                key={l.code}
                onClick={() => setLocale(l.code)}
                className={"flex-1 py-1.5 rounded text-xs font-heading tracking-wide transition-all flex items-center justify-center gap-1 " + (locale === l.code ? "bg-[rgba(201,150,58,0.2)] text-[#c9963a] border border-[rgba(201,150,58,0.3)]" : "text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8]")}
              >
                <span>{l.flag}</span>
                <span className="hidden lg:inline text-[10px]">{l.code.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="p-4 border-t border-[rgba(201,150,58,0.15)] space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2 text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8] text-xs font-heading tracking-wide uppercase transition-colors"
          >
            ← {t("admin.back_to_site")}
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-2 text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8] text-xs font-heading tracking-wide uppercase transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            {t("admin.logout")}
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-[#1a1a1a] border-b border-[rgba(201,150,58,0.15)] px-6 py-4 flex items-center justify-between lg:hidden">
          <span className="font-display text-lg font-bold text-[#f5f0e8]">Admin</span>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-[#c9963a]">
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </header>
        <main className="flex-1 p-2 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
