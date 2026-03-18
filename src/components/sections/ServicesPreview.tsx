"use client";

import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { useI18n } from "@/i18n";
import { useServices } from "@/hooks/useServices";

export default function ServicesPreview() {
  const { t } = useI18n();
  const { services, loading } = useServices();
  const preview = services.slice(0, 3);

  if (loading) return (
    <section className="section-pad bg-[#111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-center items-center h-48">
        <div className="text-[rgba(245,240,232,0.4)] font-heading tracking-wider uppercase text-sm">
          {t("common.loading")}
        </div>
      </div>
    </section>
  );

  return (
    <section className="section-pad bg-[#111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="badge justify-center">{t("services.badge")}</div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#f5f0e8] mb-4">
            {t("services.title")}
          </h2>
          <p className="text-[rgba(245,240,232,0.6)] text-lg max-w-xl mx-auto">
            {t("services.subtitle")}
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {preview.map((svc, i) => (
            <div
              key={svc.id}
              className="card p-8 group relative overflow-hidden"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {/* Popular badge */}
              {svc.popular && (
                <span className="absolute top-4 right-4 bg-[#c9963a] text-[#1a1a1a] font-heading text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-sm">
                  {t("common.popular")}
                </span>
              )}

              {/* Gold corner accent */}
              <div className="absolute top-0 left-0 w-1 h-12 bg-[#c9963a] rounded-br" />

              {/* Icon */}
              <div className="text-4xl mb-5">{svc.icon}</div>

              {/* Name */}
              <h3 className="font-heading text-xl tracking-wide text-[#f5f0e8] mb-3">
                {svc.name}
              </h3>

              {/* Description */}
              <p className="text-[rgba(245,240,232,0.6)] text-sm leading-relaxed mb-6">
                {svc.description}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between pt-5 border-t border-[rgba(201,150,58,0.15)]">
                <div>
                  <span className="text-[rgba(245,240,232,0.45)] text-xs font-heading uppercase tracking-wider">
                    {t("services.from")}{" "}
                  </span>
                  <span className="font-display text-2xl font-bold text-[#c9963a]">
                    ${svc.price}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[rgba(245,240,232,0.4)] text-xs">
                  <Clock className="w-3 h-3" />
                  <span>{svc.duration} {t("services.min")}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All */}
        <div className="text-center">
          <Link href="/services" className="btn btn-ghost inline-flex items-center gap-2">
            {t("services.view_all")}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
