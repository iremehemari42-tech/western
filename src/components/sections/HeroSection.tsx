"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/i18n";
import { SHOP_CONFIG } from "@/data/booking";

export default function HeroSection() {
  const { t } = useI18n();

  return (
    <section
      className="relative min-h-screen flex flex-col justify-center overflow-hidden grain-overlay"
      style={{
        background: `
          radial-gradient(ellipse 80% 60% at 60% 40%, rgba(201,150,58,0.08) 0%, transparent 60%),
          radial-gradient(ellipse 60% 80% at 10% 80%, rgba(139,26,42,0.12) 0%, transparent 50%),
          #1a1a1a
        `,
      }}
    >
      {/* Decorative vertical barber pole */}
      <div className="absolute right-0 top-0 bottom-0 w-6 barber-stripe hidden xl:block" />

      {/* Background large text */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
        aria-hidden="true"
      >
        <span
          className="font-display text-[clamp(6rem,18vw,18rem)] font-black text-[rgba(201,150,58,0.04)] leading-none tracking-tight"
          style={{ userSelect: "none" }}
        >
          BARBER
        </span>
      </div>

      {/* Horizontal rule accent */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#c9963a] to-transparent opacity-30" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-32 pb-24 w-full">
        <div className="max-w-3xl">
          {/* Tagline */}
          <div
            className="animate-fade-up opacity-0 badge mb-6"
            style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}
          >
            {t("hero.tagline")}
          </div>

          {/* Main Headline */}
          <h1
            className="animate-fade-up opacity-0 font-display text-[clamp(3rem,7vw,6.5rem)] font-black leading-[0.95] tracking-tight mb-6"
            style={{ animationDelay: "0.25s", animationFillMode: "forwards" }}
          >
            <span className="text-[#f5f0e8] block">{t("hero.title")}</span>
            <span
              className="block italic"
              style={{
                background: "linear-gradient(135deg, #c9963a 0%, #e2b05a 50%, #9a7228 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              {t("hero.title_accent")}
            </span>
          </h1>

          {/* Divider */}
          <div
            className="animate-fade-up opacity-0 w-16 h-[2px] mb-8"
            style={{
              background: "linear-gradient(90deg, #c9963a, #9a7228)",
              animationDelay: "0.35s",
              animationFillMode: "forwards",
            }}
          />

          {/* Subtitle */}
          <p
            className="animate-fade-up opacity-0 font-body text-lg sm:text-xl text-[rgba(245,240,232,0.7)] max-w-xl leading-relaxed mb-10"
            style={{ animationDelay: "0.45s", animationFillMode: "forwards" }}
          >
            {t("hero.subtitle")}
          </p>

          {/* CTAs */}
          <div
            className="animate-fade-up opacity-0 flex flex-wrap gap-4 mb-12"
            style={{ animationDelay: "0.55s", animationFillMode: "forwards" }}
          >
            <Link href="/booking" className="btn btn-primary text-sm">
              {t("hero.cta_book")}
            </Link>
            <Link href="/services" className="btn btn-outline text-sm">
              {t("hero.cta_services")}
            </Link>
            {/* WhatsApp CTA */}
            <a
              href={`https://wa.me/${SHOP_CONFIG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                t("booking.whatsapp_message")
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn text-sm"
              style={{
                background: "#25D366",
                color: "#fff",
                border: "2px solid #25D366",
              }}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              {t("booking.whatsapp")}
            </a>
          </div>

          {/* Stats row */}
          <div
            className="animate-fade-up opacity-0 grid grid-cols-3 gap-6 max-w-sm"
            style={{ animationDelay: "0.65s", animationFillMode: "forwards" }}
          >
            {[
              { num: t("intro.stat1_num"), label: t("intro.stat1_label") },
              { num: t("intro.stat2_num"), label: t("intro.stat2_label") },
              { num: t("intro.stat3_num"), label: t("intro.stat3_label") },
            ].map(({ num, label }) => (
              <div key={label} className="text-center border-r last:border-0 border-[rgba(201,150,58,0.15)] pr-4 last:pr-0">
                <div className="font-display text-2xl font-bold text-[#c9963a]">{num}</div>
                <div className="font-body text-xs text-[rgba(245,240,232,0.5)] mt-0.5 leading-tight">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-[rgba(245,240,232,0.4)] text-xs font-heading tracking-widest uppercase animate-bounce">
        <span>{t("hero.scroll")}</span>
        <ChevronDown className="w-4 h-4" />
      </div>
    </section>
  );
}
