"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Scissors } from "lucide-react";
import { useI18n, LOCALES } from "@/i18n";

export default function Navbar() {
  const { t, locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "/",          key: "nav.home"     },
    { href: "/services",  key: "nav.services" },
    { href: "/barbers",   key: "nav.barbers"  },
    { href: "/gallery",   key: "nav.gallery"  },
    { href: "/contacts",  key: "nav.contacts" },
  ];

  const currentLocale = LOCALES.find((l) => l.code === locale);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#111] border-b border-[rgba(201,150,58,0.15)] shadow-lg py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 bg-[#c9963a] rounded-sm flex items-center justify-center group-hover:bg-[#e2b05a] transition-colors">
            <Scissors className="w-5 h-5 text-[#1a1a1a]" />
          </div>
          <div className="leading-none">
            <div className="font-heading text-[#c9963a] text-xs tracking-[0.2em] uppercase">Western</div>
            <div className="font-display text-white text-lg font-bold leading-tight">Barber Shop</div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map(({ href, key }) => (
            <Link
              key={href}
              href={href}
              className={`font-heading text-xs tracking-[0.15em] uppercase transition-colors hover:text-[#c9963a] ${
                pathname === href ? "text-[#c9963a]" : "text-[rgba(245,240,232,0.75)]"
              }`}
            >
              {t(key)}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.7)] hover:text-[#c9963a] transition-colors px-2 py-1"
            >
              <span>{currentLocale?.flag}</span>
              <span className="hidden sm:inline">{currentLocale?.code.toUpperCase()}</span>
              <span className="text-[10px]">▾</span>
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full mt-2 w-36 bg-[#222] border border-[rgba(201,150,58,0.2)] rounded shadow-xl overflow-hidden z-50">
                {LOCALES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => { setLocale(l.code); setLangOpen(false); }}
                    className={`w-full flex items-center gap-2 px-4 py-2.5 font-body text-sm text-left transition-colors hover:bg-[rgba(201,150,58,0.1)] ${
                      locale === l.code ? "text-[#c9963a]" : "text-[rgba(245,240,232,0.8)]"
                    }`}
                  >
                    <span>{l.flag}</span>
                    <span>{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Book Button (desktop) */}
          <Link
            href="/booking"
            className="btn btn-primary hidden sm:inline-flex text-xs py-2.5 px-5"
          >
            {t("nav.booking")}
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden p-2 text-[#c9963a]"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="lg:hidden bg-[#111] border-t border-[rgba(201,150,58,0.15)] px-4 py-6">
          <nav className="flex flex-col gap-4">
            {navLinks.map(({ href, key }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`font-heading text-sm tracking-[0.15em] uppercase py-2 border-b border-[rgba(201,150,58,0.1)] transition-colors ${
                  pathname === href ? "text-[#c9963a]" : "text-[rgba(245,240,232,0.75)]"
                }`}
              >
                {t(key)}
              </Link>
            ))}
            <Link
              href="/booking"
              onClick={() => setOpen(false)}
              className="btn btn-primary mt-2"
            >
              {t("nav.booking")}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
