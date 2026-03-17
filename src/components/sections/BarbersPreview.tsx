"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Instagram } from "lucide-react";
import { useI18n } from "@/i18n";
import { barbers } from "@/data/barbers";

export default function BarbersPreview() {
  const { t } = useI18n();
  const preview = barbers.slice(0, 4);

  return (
    <section className="section-pad bg-[#1a1a1a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="badge justify-center">{t("barbers.badge")}</div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#f5f0e8] mb-4">
            {t("barbers.title")}
          </h2>
          <p className="text-[rgba(245,240,232,0.6)] text-lg max-w-xl mx-auto">
            {t("barbers.subtitle")}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {preview.map((barber) => (
            <div key={barber.id} className="group relative overflow-hidden rounded bg-[#222] border border-[rgba(201,150,58,0.1)] hover:border-[rgba(201,150,58,0.4)] transition-all duration-300">
              {/* Photo */}
              <div className="relative aspect-[3/4] overflow-hidden">
                <Image
                  src={barber.image}
                  alt={barber.name}
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-transparent to-transparent" />

                {/* Instagram link */}
                {barber.instagram && (
                  <a
                    href={`https://instagram.com/${barber.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute top-3 right-3 w-8 h-8 bg-[rgba(0,0,0,0.6)] rounded flex items-center justify-center text-[#c9963a] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#c9963a] hover:text-[#1a1a1a]"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="font-heading text-xs tracking-widest text-[#c9963a] uppercase mb-1">
                  {barber.experience} {t("barbers.years_exp")}
                </div>
                <h3 className="font-display text-lg font-bold text-[#f5f0e8] mb-1">
                  {barber.name}
                </h3>
                <p className="text-[rgba(245,240,232,0.45)] text-xs mb-3">{barber.role}</p>
                <div className="flex flex-wrap gap-1">
                  {barber.specialties.slice(0, 2).map((s) => (
                    <span
                      key={s}
                      className="text-[9px] font-heading tracking-wider uppercase bg-[rgba(201,150,58,0.1)] text-[#c9963a] border border-[rgba(201,150,58,0.2)] px-2 py-0.5 rounded-sm"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Book button (appears on hover) */}
              <div className="px-4 pb-4 opacity-0 group-hover:opacity-100 transition-opacity -mt-1">
                <Link
                  href={`/booking?barber=${barber.id}`}
                  className="btn btn-primary w-full text-xs py-2"
                >
                  {t("barbers.book_with")} {barber.name.split(" ")[0]}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/barbers" className="btn btn-ghost inline-flex items-center gap-2">
            {t("barbers.badge")}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
