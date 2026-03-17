"use client";

import { MapPin, Phone, Clock, Instagram, ExternalLink } from "lucide-react";
import { useI18n } from "@/i18n";
import { useSettings } from "@/hooks/useSettings";

export default function ContactsPage() {
  const { t } = useI18n();
  const { settings, loading } = useSettings();
  if (loading) return null;

  const GOOGLE_MAPS_URL = "https://maps.google.com/?q=Phnom+Penh+Cambodia";
  const GOOGLE_MAPS_EMBED = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125326.4454!2d104.778!3d11.562!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310951d554b2e011%3A0x6dbf8f0d8e6f7e00!2sPhnom+Penh%2C+Cambodia!5e0!3m2!1sen!2s!4v1700000000000";

  const hoursDisplay = [
	  { label: "Monday",    hour: settings.hours.monday    },
	  { label: "Tuesday",   hour: settings.hours.tuesday   },
	  { label: "Wednesday", hour: settings.hours.wednesday },
	  { label: "Thursday",  hour: settings.hours.thursday  },
	  { label: "Friday",    hour: settings.hours.friday    },
	  { label: "Saturday",  hour: settings.hours.saturday  },
	  { label: "Sunday",    hour: settings.hours.sunday    },
  ];

  return (
    <div className="min-h-screen bg-[#1a1a1a] pt-28">
      <div className="relative bg-[#111] border-b border-[rgba(201,150,58,0.15)] py-20 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 barber-stripe" />
        <div className="absolute inset-0" style={{background: "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(201,150,58,0.07) 0%, transparent 70%)"}} />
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
                  <a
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

            <div className="card p-7">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 bg-[rgba(201,150,58,0.1)] border border-[rgba(201,150,58,0.3)] rounded flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-[#c9963a]" />
                </div>
                <div>
                  <div className="font-heading text-xs tracking-widest uppercase text-[#c9963a] mb-1">
                    {t("contacts.phone_label")}
                  </div>
                  <a
                    href={"tel:" + settings.phone}
                    className="text-[#f5f0e8] font-body text-lg hover:text-[#c9963a] transition-colors"
                  >
                    {settings.phone}
                  </a>
                  <div className="mt-3">
                    <a
                      href={"https://wa.me/" + settings.whatsapp.replace(/\D/g, "")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-heading tracking-wider uppercase text-[#25D366] hover:text-[#1db954] transition-colors"
                    >
                      WhatsApp Us
                    </a>
                  </div>
                </div>
              </div>
            </div>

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
                    {hoursDisplay.map(function(item) {
                      return (
                        <div key={item.label} className="flex justify-between text-sm border-b border-[rgba(201,150,58,0.08)] pb-2 last:border-0 last:pb-0">
                          <span className="text-[rgba(245,240,232,0.55)]">{item.label}</span>
                          <span className="text-[#f5f0e8] font-medium">
                            {item.hour.closed ? "Closed" : item.hour.open + " – " + item.hour.close}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-7">
              <div className="font-heading text-xs tracking-widest uppercase text-[#c9963a] mb-4">
                {t("contacts.follow")}
              </div>
              <div className="flex gap-3">
                <a
                  href={"https://instagram.com/" + settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[rgba(201,150,58,0.08)] border border-[rgba(201,150,58,0.2)] rounded px-4 py-3 text-[#c9963a] text-sm font-heading tracking-wider uppercase hover:bg-[rgba(201,150,58,0.15)] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  {"@" + settings.instagram}
                </a>
              </div>
            </div>

          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded overflow-hidden border border-[rgba(201,150,58,0.2)] flex-1 min-h-[400px]">
              <iframe
                src={GOOGLE_MAPS_EMBED}
                width="100%"
                height="100%"
                style={{border: 0, minHeight: "400px"}}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Western Barber Shop location"
              />
            </div>
            <div
              className="rounded p-8 text-center relative overflow-hidden"
              style={{background: "linear-gradient(135deg, rgba(201,150,58,0.15) 0%, rgba(139,26,42,0.1) 100%)", border: "1px solid rgba(201,150,58,0.25)"}}
            >
              <div className="text-4xl mb-3">✂️</div>
              <h3 className="font-display text-2xl font-bold text-[#f5f0e8] mb-2">Ready to visit?</h3>
              <p className="text-[rgba(245,240,232,0.6)] text-sm mb-5">
                Book your appointment and we will have everything ready when you arrive.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a href="/booking" className="btn btn-primary">Book Online</a>
                <a
                  href={"https://wa.me/" + settings.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent("Hello! I'd like to book a haircut at Western Barber Shop.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{background: "#25D366", color: "#fff", border: "2px solid #25D366"}}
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
