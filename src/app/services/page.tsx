"use client";

import Link from "next/link";
import { Clock, CheckCircle } from "lucide-react";
import { useI18n } from "@/i18n";
import { useServices } from "@/hooks/useServices";
import { SHOP_CONFIG } from "@/data/booking";

export default function ServicesPage() {
  const { t } = useI18n();
  const { services, loading } = useServices();

  const categories = [
    { key: "hair",  label: "Hair",  icon: "✂️" },
    { key: "combo", label: "Combo", icon: "🧴" },
    { key: "beard", label: "Beard", icon: "🪒" },
    { key: "kids",  label: "Kids",  icon: "👦" },
    { key: "extra", label: "Extra", icon: "⭐" },
  ];

  if (loading) return (
    <div className="min-h-screen bg-[#1a1a1a] pt-28 flex items-center justify-center">
      <div className="text-[rgba(245,240,232,0.4)] font-heading tracking-wider uppercase">
        {t("common.loading")}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#1a1a1a] pt-28">
      {/* Page Header */}
      <div className="relative bg-[#111] border-b border-[rgba(201,150,58,0.15)] py-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(201,150,58,0.07) 0%, transparent 70%)"
        }} />
        <div className="absolute top-0 left-0 right-0 h-1 barber-stripe" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="badge justify-center">{t("services.badge")}</div>
          <h1 className="font-display text-5xl sm:text-7xl font-black text-[#f5f0e8] mb-4">
            {t("services.title")}
          </h1>
          <p className="text-[rgba(245,240,232,0.6)] text-lg max-w-xl mx-auto">
            {t("services.subtitle")}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        {/* Services by category */}
        {categories.map((cat) => {
          const catServices = services.filter((s) => s.category === cat.key);
          if (!catServices.length) return null;

          return (
            <div key={cat.key} className="mb-16">
              {/* Category Header */}
              <div className="flex items-center gap-4 mb-8">
                <span className="text-3xl">{cat.icon}</span>
                <div>
                  <div className="h-[1px] w-12 bg-[#c9963a] mb-2" />
                  <h2 className="font-heading text-2xl tracking-wide text-[#f5f0e8] uppercase">
                    {cat.label}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catServices.map((svc) => (
                  <div key={svc.id} className="card p-8 relative overflow-hidden group">
                    {/* Popular */}
                    {svc.popular && (
                      <div className="absolute top-0 right-0 bg-[#c9963a] text-[#1a1a1a] font-heading text-[10px] tracking-[0.15em] uppercase px-3 py-1 rounded-bl">
                        {t("common.popular")}
                      </div>
                    )}

                    {/* Left gold accent line */}
                    <div className="absolute top-0 left-0 w-1 h-0 bg-[#c9963a] group-hover:h-full transition-all duration-500 rounded-r" />

                    <div className="text-4xl mb-5">{svc.icon}</div>

                    <h3 className="font-heading text-xl tracking-wide text-[#f5f0e8] mb-3 uppercase">
                      {svc.name}
                    </h3>

                    <p className="text-[rgba(245,240,232,0.6)] text-sm leading-relaxed mb-6">
                      {svc.description}
                    </p>

                    {/* Includes */}
                    <div className="space-y-1.5 mb-6">
                      {["Consultation included", "Premium products", "Professional finish"].map((item) => (
                        <div key={item} className="flex items-center gap-2 text-xs text-[rgba(245,240,232,0.5)]">
                          <CheckCircle className="w-3.5 h-3.5 text-[#c9963a] shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-5 border-t border-[rgba(201,150,58,0.15)] flex items-center justify-between">
                      <div className="flex items-baseline gap-1">
                        <span className="text-[rgba(245,240,232,0.45)] text-xs font-heading uppercase tracking-wider">
                          {t("services.from")}
                        </span>
                        <span className="font-display text-3xl font-bold text-[#c9963a]">
                          ${svc.price}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-1 text-[rgba(245,240,232,0.4)] text-xs">
                          <Clock className="w-3 h-3" />
                          <span>{svc.duration} {t("services.min")}</span>
                        </div>
                        <Link
                          href={`/booking?service=${svc.id}`}
                          className="btn btn-primary text-xs py-1.5 px-4"
                        >
                          {t("services.book_this")}
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* WhatsApp CTA */}
        <div className="mt-16 text-center p-10 bg-[#222] border border-[rgba(201,150,58,0.2)] rounded">
          <p className="text-[rgba(245,240,232,0.6)] mb-4 font-body">
            Not sure which service to choose? Chat with us!
          </p>
          <a
            href={`https://wa.me/${SHOP_CONFIG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t("booking.whatsapp_message"))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn inline-flex items-center gap-2"
            style={{ background: "#25D366", color: "#fff", border: "2px solid #25D366" }}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            {t("booking.whatsapp")}
          </a>
        </div>
      </div>
    </div>
  );
}
