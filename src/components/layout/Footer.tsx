"use client";

import Link from "next/link";
import { Scissors, MapPin, Phone, Instagram } from "lucide-react";
import { useI18n } from "@/i18n";
import { useSettings } from "@/hooks/useSettings";

export default function Footer() {
  const { t } = useI18n();
  const { settings, loading } = useSettings();
  if (loading) return null;
  const year = new Date().getFullYear();

  const links = [
    { href: "/",          key: "nav.home"     },
    { href: "/services",  key: "nav.services" },
    { href: "/barbers",   key: "nav.barbers"  },
    { href: "/gallery",   key: "nav.gallery"  },
    { href: "/booking",   key: "nav.booking"  },
    { href: "/contacts",  key: "nav.contacts" },
  ];

  return (
    <footer className="bg-[#111] border-t border-[rgba(201,150,58,0.15)]">
      {/* Barber pole accent */}
      <div className="h-1 barber-stripe" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#c9963a] rounded-sm flex items-center justify-center">
                <Scissors className="w-5 h-5 text-[#1a1a1a]" />
              </div>
              <div>
                <div className="font-heading text-[#c9963a] text-xs tracking-[0.2em] uppercase">Western</div>
                <div className="font-display text-white text-xl font-bold">Barber Shop</div>
              </div>
            </div>
            <p className="text-[rgba(245,240,232,0.6)] text-sm leading-relaxed max-w-xs">
              {t("footer.tagline")}
            </p>
            <div className="mt-5 flex gap-3">
              <a
                href={"https://instagram.com/" + settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 border border-[rgba(201,150,58,0.3)] rounded flex items-center justify-center text-[#c9963a] hover:bg-[#c9963a] hover:text-[#1a1a1a] transition-all"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={"https://wa.me/" + settings.whatsapp.replace(/\D/g, "")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 border border-[rgba(201,150,58,0.3)] rounded flex items-center justify-center text-[#c9963a] hover:bg-[#25D366] hover:border-[#25D366] hover:text-white transition-all text-xs font-bold"
              >
                WA
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-5">
              {t("footer.links")}
            </h4>
            <ul className="space-y-2.5">
              {links.map(({ href, key }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-[rgba(245,240,232,0.6)] text-sm hover:text-[#c9963a] transition-colors font-body flex items-center gap-2"
                  >
                    <span className="w-1 h-1 bg-[#c9963a] rounded-full" />
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-5">
              {t("contacts.badge")}
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3 text-[rgba(245,240,232,0.6)]">
                <MapPin className="w-4 h-4 text-[#c9963a] shrink-0 mt-0.5" />
                <span className="whitespace-pre-line">{settings.address}</span>
              </li>
              <li className="flex gap-3 text-[rgba(245,240,232,0.6)]">
                <Phone className="w-4 h-4 text-[#c9963a] shrink-0 mt-0.5" />
                <a href={"tel:" + settings.phone} className="hover:text-[#c9963a] transition-colors">
                  {settings.phone}
                </a>
              </li>
            </ul>
            <div className="mt-4 text-[rgba(245,240,232,0.5)] text-xs leading-relaxed">
              {Object.entries(settings.hours).map(([day, h]) => (
                !h.closed && (
                  <div key={day} className="capitalize">
                    {day}: {h.open} – {h.close}
                  </div>
                )
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[rgba(201,150,58,0.1)] py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-[rgba(245,240,232,0.35)] text-xs">
          <span>© {year} Western Barber Shop. {t("footer.rights")}</span>
          <span>Phnom Penh, Cambodia</span>
        </div>
      </div>
    </footer>
  );
}
