"use client";

import { MapPin, Phone, Clock, Instagram, ExternalLink } from "lucide-react";
import { useI18n } from "@/i18n";
import { useSettings } from "@/hooks/useSettings";

const DAY_LABELS: Record<string, string> = {
  monday:    "Mon – Fri",
  tuesday:   "",
  wednesday: "",
  thursday:  "",
  friday:    "",
  saturday:  "Saturday",
  sunday:    "Sunday",
};

export default function ContactsPage() {
  const { t } = useI18n();
  const { settings, loading } = useSettings();

  const GOOGLE_MAPS_URL = "https://maps.google.com/?q=Phnom+Penh+Cambodia";
  const GOOGLE_MAPS_EMBED = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125326.4454!2d104.778!3d11.562!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310951d554b2e011%3A0x6dbf8f0d8e6f7e00!2sPhnom+Penh%2C+Cambodia!5e0!3m2!1sen!2s!4v1700000000000";

  // Build display hours — group Mon-Fri together
  const monFri = ["monday","tuesday","wednesday","thursday","friday"];
  const monFriHour = settings.hours.monday;
  const satHour = settings.hours.saturday;
  const sunHour = settings.hours.sunday;

  const hoursDisplay = [
    { label: "Mon – Fri", hour: monFriHour },
    { label: "Saturday",  hour: satHour    },
    { label: "Sunday",    hour: sunHour    },
  ];

  return (
    <div className="min-h-screen bg-[#1a1a1a] pt-28">
      <div className="relative bg-[#111] border-b border-[rgba(201,150,58,0.15)] py-20 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 barber-stripe" />
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(201,150,58,0.07) 0%, transparent 70%)"
        }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="badge justify-center">{t("contacts.badge")}</div>
          <h1 className="font-display text-5xl sm:text-7xl font-black text-[#f5f0e8] mb-4">
            {t("contacts.title")}
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="flex flex-col gap-6">
            {/* Address */}
            <div className="card p-7">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 bg-[rgba(201,150,58,0.1)] border border-[rgba(201,150,58,0.3)] rounded flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-[#c9963a]" />
                </div>
                <div>
                  <div className="font-heading text-xs tracking-widest uppercase text-[#c9963a] mb-1">
                    {t("contacts.address_label")}
                  </div>
                  <p className="text-[#f5f0e8] font-body whitespace-pre-line leading-relaxed">
                    {settings.address}
                  </p>
                  
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#c9963a] text-xs font-heading tracking-wider uppercase mt-3 hover:text-[#e2b05a] transition-colors"
                  >
                    {t("contacts.get_directions")}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Phone */}
            <div className="card p-7">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 bg-[rgba(201,150,58,0.1)] border border-[rgba(201,150,58,0.3)] rounded flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-[#c9963a]" />
                </div>
                <div>
                  <div className="font-heading text-xs tracking-widest uppercase text-[#c9963a] mb-1">
                    {t("contacts.phone_label")}
                  </div>
                  
                    href={`tel:${settings.phone}`}
                    className="text-[#f5f0e8] font-body text-lg hover:text-[#c9963a] transition-colors"
                  >
                    {settings.phone}
                  </a>
                  <div className="mt-3">
                    
                      href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-heading tracking-wider uppercase text-[#25D366] hover:text-[#1db954] transition-colors"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      WhatsApp Us
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Hours */}
            <div className="card p-7">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 bg-[rgba(201,150,58,0.1)] border border-[rgba(201,150,58,0.3)] rounded flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-[#c9963a]" />
                </div>
                <div className="flex-1">
                  <div className="font-heading text-xs tracking-widest uppercase text-[#c9963a] mb-3">
                    {t("contacts.hours_label")}
                  </div>
                  <div className="space-y-2">
                    {hoursDisplay.map(({ label, hour }) => (
                      <div key={label} className="flex justify-between text-sm border-b border-[rgba(201,150,58,0.08)] pb-2 last:border-0 last:pb-0">
                        <span className="text-[rgba(245,240,232,0.55)]">{label}</span>
                        <span className="text-[#f5f0e8] font-medium">
                          {hour.closed ? "Closed" : `${hour.open} – ${hour.close}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Social */}
            <div className="card p-7">
              <div className="font-heading text-xs tracking-widest uppercase text-[#c9963a] mb-4">
                {t("contacts.follow")}
              </div>
              <div className="flex gap-3">
                
                  href={`https://instagram.com/${settings.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[rgba(201,150,58,0.08)] border border-[rgba(201,150,58,0.2)] rounded px-4 py-3 text-[#c9963a] text-sm font-heading tracking-wider uppercase hover:bg-[rgba(201,150,58,0.15)] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  @{settings.instagram}
                </a>
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="flex flex-col gap-6">
            <div className="rounded overflow-hidden border border-[rgba(201,150,58,0.2)] flex-1 min-h-[400px]">
              <iframe
                src={GOOGLE_MAPS_EMBED}
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: "400px" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Western Barber Shop location"
              />
            </div>
            <div
              className="rounded p-8 text-center relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, rgba(201,150,58,0.15) 0%, rgba(139,26,42,0.1) 100%)", border: "1px solid rgba(201,150,58,0.25)" }}
            >
              <div className="text-4xl mb-3">✂️</div>
              <h3 className="font-display text-2xl font-bold text-[#f5f0e8] mb-2">Ready to visit?</h3>
              <p className="text-[rgba(245,240,232,0.6)] text-sm mb-5">
                Book your appointment and we'll have everything ready when you arrive.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a href="/booking" className="btn btn-primary">Book Online</a>
                
                  href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello! I'd like to book a haircut at Western Barber Shop.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{ background: "#25D366", color: "#fff", border: "2px solid #25D366" }}
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}