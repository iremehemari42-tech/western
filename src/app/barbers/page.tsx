"use client";

import Image from "next/image";
import Link from "next/link";
import { Instagram, Award, Scissors } from "lucide-react";
import { useI18n } from "@/i18n";
import { useBarbers } from "@/hooks/useBarbers";

export default function BarbersPage() {
  const { t } = useI18n();
  const { barbers, loading } = useBarbers();
  if (loading) return <div className="min-h-screen bg-[#1a1a1a] pt-28 flex items-center justify-center"><div className="text-[rgba(245,240,232,0.4)] font-heading tracking-wider uppercase">{t("common.loading")}</div></div>;

  return (
    <div className="min-h-screen bg-[#1a1a1a] pt-28">
      {/* Page Header */}
      <div className="relative bg-[#111] border-b border-[rgba(201,150,58,0.15)] py-20 overflow-hidden">
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(201,150,58,0.07) 0%, transparent 70%)"
        }} />
        <div className="absolute top-0 left-0 right-0 h-1 barber-stripe" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="badge justify-center">{t("barbers.badge")}</div>
          <h1 className="font-display text-5xl sm:text-7xl font-black text-[#f5f0e8] mb-4">
            {t("barbers.title")}
          </h1>
          <p className="text-[rgba(245,240,232,0.6)] text-lg max-w-xl mx-auto">
            {t("barbers.subtitle")}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {barbers.map((barber, i) => (
            <div
              key={barber.id}
              className="group bg-[#222] border border-[rgba(201,150,58,0.1)] hover:border-[rgba(201,150,58,0.4)] rounded overflow-hidden transition-all duration-400 flex flex-col sm:flex-row"
            >
              {/* Photo */}
              <div className="relative w-full sm:w-56 h-64 sm:h-auto shrink-0 overflow-hidden">
                <Image
                  src={barber.image}
                  alt={barber.name}
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-600 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, 224px"
                  priority={i < 2}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[rgba(34,34,34,0.3)] sm:block hidden" />
              </div>

              {/* Content */}
              <div className="p-7 flex flex-col justify-between flex-1">
                <div>
                  {/* Role */}
                  <div className="font-heading text-xs tracking-[0.2em] text-[#c9963a] uppercase mb-1">
                    {barber.role}
                  </div>

                  {/* Name */}
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f0e8] mb-1">
                    {barber.name}
                  </h2>

                  {/* Experience */}
                  <div className="flex items-center gap-1.5 mb-4">
                    <Award className="w-3.5 h-3.5 text-[#c9963a]" />
                    <span className="text-[rgba(245,240,232,0.5)] text-xs">
                      {barber.experience} {t("barbers.years_exp")}
                    </span>
                  </div>

                  {/* Bio */}
                  <p className="text-[rgba(245,240,232,0.6)] text-sm leading-relaxed mb-5">
                    {barber.bio}
                  </p>

                  {/* Specialties */}
                  <div className="flex flex-wrap gap-2 mb-5">
                    {barber.specialties.map((s) => (
                      <span
                        key={s}
                        className="flex items-center gap-1.5 bg-[rgba(201,150,58,0.08)] border border-[rgba(201,150,58,0.2)] text-[#c9963a] text-[11px] font-heading tracking-wider uppercase px-3 py-1 rounded-sm"
                      >
                        <Scissors className="w-2.5 h-2.5" />
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-4 border-t border-[rgba(201,150,58,0.1)]">
                  <Link
                    href={`/booking?barber=${barber.id}`}
                    className="btn btn-primary text-xs py-2 px-5 flex-1 text-center"
                  >
                    {t("barbers.book_with")} {barber.name.split(" ")[0]}
                  </Link>
                  {barber.instagram && (
                    <a
                      href={`https://instagram.com/${barber.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 border border-[rgba(201,150,58,0.3)] rounded flex items-center justify-center text-[#c9963a] hover:bg-[#c9963a] hover:text-[#1a1a1a] transition-all shrink-0"
                    >
                      <Instagram className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
