"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { CheckCircle, ChevronRight, ChevronLeft, Clock, User, Calendar, Phone } from "lucide-react";
import { useI18n } from "@/i18n";
import { services } from "@/data/services";
import { barbers } from "@/data/barbers";
import { SHOP_CONFIG } from "@/data/booking";
import { useBooking } from "@/hooks/useBooking";

function BookingForm() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const {
    getAvailableSlots, createBooking, isSlotAvailable,
    minDate, maxDate, isDateDisabled,
    formatDateDisplay, formatDateValue,
  } = useBooking();

  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<string>(searchParams.get("service") || "");
  const [selectedBarber, setSelectedBarber] = useState<string>(searchParams.get("barber") || "any");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  const service = services.find((s) => s.id === selectedService);
  const barber = barbers.find((b) => b.id === selectedBarber);

  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

useEffect(() => {
  if (selectedBarber && selectedDate && service) {
    getAvailableSlots(selectedBarber, formatDateValue(selectedDate), service.duration)
      .then(setAvailableSlots);
  } else {
    setAvailableSlots([]);
  }
}, [selectedBarber, selectedDate, service]);

  const canProceed = [
    selectedService !== "",
    selectedBarber !== "",
    selectedDate !== null,
    selectedTime !== "",
    clientName.trim() !== "" && clientPhone.trim() !== "",
  ];

const handleSubmit = async () => {
  if (!selectedDate || !service) return;

  const dateStr = formatDateValue(selectedDate);
  const barberObj = barbers.find((b) => b.id === selectedBarber);

  setSubmitting(true);
  setError("");

  try {
    await createBooking({
      serviceId: selectedService,
      serviceName: t(service.nameKey),
      barberId: selectedBarber,
      barberName: barberObj?.name || "Any Available",
      date: dateStr,
      time: selectedTime,
      duration: service.duration,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
    });

    // Google Calendar
    try {
      await fetch("/api/booking/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: t(service.nameKey),
          barberName: barberObj?.name || "Any Available",
          clientName,
          clientPhone,
          date: dateStr,
          time: selectedTime,
          duration: service.duration,
        }),
      });
    } catch {
      console.warn("Calendar sync skipped");
    }

    setConfirmed(true);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "slot_taken") {
      setError(t("booking.slot_taken"));
      setStep(4);
    } else {
      setError(t("common.error"));
    }
  } finally {
    setSubmitting(false);
  }
};

  const stepLabels = [
    t("booking.step1"),
    t("booking.step2"),
    t("booking.step3"),
    t("booking.step4"),
    t("booking.step5"),
  ];

  // ─── SUCCESS SCREEN ───────────────────────────────────────────
  if (confirmed && selectedDate) {
    return (
      <div className="text-center py-16 max-w-lg mx-auto">
        <div className="w-20 h-20 bg-[rgba(201,150,58,0.15)] border-2 border-[#c9963a] rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-[#c9963a]" />
        </div>
        <h2 className="font-display text-3xl font-bold text-[#f5f0e8] mb-3">
          {t("booking.success_title")}
        </h2>
        <p className="text-[rgba(245,240,232,0.65)] mb-6">
          {t("booking.success_body", {
            date: formatDateDisplay(selectedDate),
            time: selectedTime,
          })}
        </p>

        <div className="bg-[#222] border border-[rgba(201,150,58,0.2)] rounded p-6 mb-8 text-left space-y-3">
          {[
            { icon: <CheckCircle className="w-4 h-4 text-[#c9963a]" />, label: "Service", value: service ? t(service.nameKey) : "" },
            { icon: <User className="w-4 h-4 text-[#c9963a]" />, label: "Barber", value: barber?.name || "Any Available" },
            { icon: <Calendar className="w-4 h-4 text-[#c9963a]" />, label: "Date", value: formatDateDisplay(selectedDate) },
            { icon: <Clock className="w-4 h-4 text-[#c9963a]" />, label: "Time", value: selectedTime },
            { icon: <Phone className="w-4 h-4 text-[#c9963a]" />, label: "Phone", value: clientPhone },
          ].map(({ icon, label, value }) => (
            <div key={label} className="flex items-center gap-3">
              {icon}
              <span className="text-[rgba(245,240,232,0.45)] text-sm w-16">{label}</span>
              <span className="text-[#f5f0e8] text-sm font-medium">{value}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="btn btn-outline">Back to Home</Link>
          <a
            href={`https://wa.me/${SHOP_CONFIG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
              `Hi! I've just booked at Western Barber Shop:\n📅 ${formatDateDisplay(selectedDate)} at ${selectedTime}\n✂️ ${service ? t(service.nameKey) : ""}\nName: ${clientName}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            style={{ background: "#25D366", color: "#fff", border: "2px solid #25D366" }}
          >
            Confirm via WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Steps */}
      <div className="flex items-center gap-0 mb-10">
        {stepLabels.map((label, i) => {
          const n = i + 1;
          const active = step === n;
          const done = step > n;
          return (
            <div key={n} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-heading font-bold transition-all ${
                    done
                      ? "bg-[#c9963a] text-[#1a1a1a]"
                      : active
                      ? "bg-[#c9963a] text-[#1a1a1a] ring-4 ring-[rgba(201,150,58,0.3)]"
                      : "bg-[#333] text-[rgba(245,240,232,0.4)]"
                  }`}
                >
                  {done ? <CheckCircle className="w-4 h-4" /> : n}
                </div>
                <span className={`text-[10px] font-heading tracking-wide mt-1 hidden sm:block ${active ? "text-[#c9963a]" : "text-[rgba(245,240,232,0.3)]"}`}>
                  {label}
                </span>
              </div>
              {i < stepLabels.length - 1 && (
                <div className={`flex-1 h-[1px] mx-1 mb-4 transition-colors ${done ? "bg-[#c9963a]" : "bg-[rgba(201,150,58,0.15)]"}`} />
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="bg-[rgba(139,26,42,0.2)] border border-[#8b1a2a] text-[#f5f0e8] text-sm px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* STEP 1 — Service */}
      {step === 1 && (
        <div>
          <h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-6">{t("booking.step1")}</h2>
          <div className="space-y-3">
            {services.map((svc) => (
              <button
                key={svc.id}
                onClick={() => { setSelectedService(svc.id); setSelectedTime(""); }}
                className={`w-full flex items-center justify-between p-5 rounded border transition-all text-left ${
                  selectedService === svc.id
                    ? "border-[#c9963a] bg-[rgba(201,150,58,0.1)]"
                    : "border-[rgba(201,150,58,0.15)] bg-[#222] hover:border-[rgba(201,150,58,0.35)]"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{svc.icon}</span>
                  <div>
                    <div className="font-heading text-sm tracking-wide text-[#f5f0e8] uppercase">{t(svc.nameKey)}</div>
                    <div className="text-[rgba(245,240,232,0.5)] text-xs mt-0.5">{svc.duration} min</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {svc.popular && (
                    <span className="text-[9px] font-heading tracking-widest uppercase bg-[rgba(201,150,58,0.2)] text-[#c9963a] px-2 py-0.5 rounded-sm">
                      {t("common.popular")}
                    </span>
                  )}
                  <span className="font-display text-xl font-bold text-[#c9963a]">${svc.price}</span>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    selectedService === svc.id ? "border-[#c9963a] bg-[#c9963a]" : "border-[rgba(201,150,58,0.3)]"
                  }`}>
                    {selectedService === svc.id && <div className="w-2 h-2 rounded-full bg-[#1a1a1a]" />}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2 — Barber */}
      {step === 2 && (
        <div>
          <h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-6">{t("booking.step2")}</h2>
          <div className="space-y-3">
            {/* Any barber option */}
            <button
              onClick={() => setSelectedBarber("any")}
              className={`w-full flex items-center gap-4 p-5 rounded border transition-all text-left ${
                selectedBarber === "any"
                  ? "border-[#c9963a] bg-[rgba(201,150,58,0.1)]"
                  : "border-[rgba(201,150,58,0.15)] bg-[#222] hover:border-[rgba(201,150,58,0.35)]"
              }`}
            >
              <div className="w-14 h-14 rounded-full bg-[#333] border-2 border-[rgba(201,150,58,0.3)] flex items-center justify-center text-2xl shrink-0">
                💈
              </div>
              <div className="flex-1">
                <div className="font-heading text-sm tracking-wide text-[#f5f0e8] uppercase">{t("booking.any_barber")}</div>
                <div className="text-[rgba(245,240,232,0.45)] text-xs">Best availability</div>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                selectedBarber === "any" ? "border-[#c9963a] bg-[#c9963a]" : "border-[rgba(201,150,58,0.3)]"
              }`}>
                {selectedBarber === "any" && <div className="w-2 h-2 rounded-full bg-[#1a1a1a]" />}
              </div>
            </button>

            {barbers.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedBarber(b.id)}
                className={`w-full flex items-center gap-4 p-5 rounded border transition-all text-left ${
                  selectedBarber === b.id
                    ? "border-[#c9963a] bg-[rgba(201,150,58,0.1)]"
                    : "border-[rgba(201,150,58,0.15)] bg-[#222] hover:border-[rgba(201,150,58,0.35)]"
                }`}
              >
                <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-[rgba(201,150,58,0.3)] shrink-0">
                  <Image src={b.image} alt={b.name} fill className="object-cover" sizes="56px" />
                </div>
                <div className="flex-1">
                  <div className="font-heading text-sm tracking-wide text-[#f5f0e8] uppercase">{b.name}</div>
                  <div className="text-[rgba(245,240,232,0.45)] text-xs">{b.role} · {b.experience} yrs exp.</div>
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {b.specialties.slice(0, 2).map((s) => (
                      <span key={s} className="text-[9px] font-heading tracking-wide uppercase text-[#c9963a] bg-[rgba(201,150,58,0.1)] px-2 py-0.5 rounded-sm">{s}</span>
                    ))}
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  selectedBarber === b.id ? "border-[#c9963a] bg-[#c9963a]" : "border-[rgba(201,150,58,0.3)]"
                }`}>
                  {selectedBarber === b.id && <div className="w-2 h-2 rounded-full bg-[#1a1a1a]" />}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3 — Date */}
      {step === 3 && (
        <div>
          <h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-6">{t("booking.step3")}</h2>
          <div className="flex justify-center">
            <DatePicker
              selected={selectedDate}
              onChange={(date) => { setSelectedDate(date); setSelectedTime(""); }}
              inline
              minDate={minDate}
              maxDate={maxDate}
              filterDate={(d) => !isDateDisabled(d)}
            />
          </div>
          {selectedDate && (
            <div className="mt-4 text-center text-[#c9963a] font-heading text-sm tracking-wider uppercase">
              <Calendar className="inline w-4 h-4 mr-2" />
              {selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </div>
          )}
        </div>
      )}

      {/* STEP 4 — Time */}
      {step === 4 && (
        <div>
          <h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-6">{t("booking.step4")}</h2>
          {availableSlots.length === 0 ? (
            <div className="text-center text-[rgba(245,240,232,0.5)] py-10">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>{t("booking.no_slots")}</p>
              <button onClick={() => setStep(3)} className="btn btn-ghost mt-4 text-xs">Change Date</button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {availableSlots.map((slot) => (
                <button
                  key={slot}
                  onClick={() => setSelectedTime(slot)}
                  className={`py-3 rounded border font-heading text-sm tracking-wider transition-all ${
                    selectedTime === slot
                      ? "border-[#c9963a] bg-[#c9963a] text-[#1a1a1a] font-bold"
                      : "border-[rgba(201,150,58,0.2)] bg-[#222] text-[rgba(245,240,232,0.7)] hover:border-[#c9963a] hover:text-[#c9963a]"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 5 — Details */}
      {step === 5 && (
        <div>
          <h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-6">{t("booking.step5")}</h2>

          {/* Summary */}
          <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-5 mb-6 space-y-2 text-sm">
            {[
              { label: "Service", value: service ? `${t(service.nameKey)} — $${service.price}` : "" },
              { label: "Barber",  value: barber?.name || "Any Available" },
              { label: "Date",    value: selectedDate ? selectedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "" },
              { label: "Time",    value: selectedTime },
            ].map(({ label, value }) => (
              <div key={label} className="flex gap-3">
                <span className="text-[rgba(245,240,232,0.4)] w-16 shrink-0">{label}</span>
                <span className="text-[#f5f0e8] font-medium">{value}</span>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.6)] mb-2">
                {t("booking.name_label")} *
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder={t("booking.name_placeholder")}
                className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] font-body text-sm outline-none transition-colors placeholder-[rgba(245,240,232,0.25)]"
              />
            </div>
            <div>
              <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.6)] mb-2">
                {t("booking.phone_label")} *
              </label>
              <input
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder={t("booking.phone_placeholder")}
                className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] font-body text-sm outline-none transition-colors placeholder-[rgba(245,240,232,0.25)]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-10 pt-6 border-t border-[rgba(201,150,58,0.15)]">
        <button
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className={`btn btn-outline text-xs ${step === 1 ? "opacity-0 pointer-events-none" : ""}`}
        >
          <ChevronLeft className="w-4 h-4" />
          {t("common.back")}
        </button>

        {step < 5 ? (
          <button
            onClick={() => setStep((s) => Math.min(5, s + 1))}
            disabled={!canProceed[step - 1]}
            className={`btn btn-primary text-xs ${!canProceed[step - 1] ? "opacity-40 cursor-not-allowed" : ""}`}
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting || !canProceed[4]}
            className={`btn btn-primary text-xs ${submitting || !canProceed[4] ? "opacity-60 cursor-not-allowed" : ""}`}
          >
            {submitting ? t("booking.submitting") : t("booking.confirm")}
            {!submitting && <CheckCircle className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

export default function BookingPage() {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-[#1a1a1a] pt-28">
      {/* Header */}
      <div className="relative bg-[#111] border-b border-[rgba(201,150,58,0.15)] py-20 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 barber-stripe" />
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(201,150,58,0.07) 0%, transparent 70%)"
        }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="badge justify-center">{t("booking.badge")}</div>
          <h1 className="font-display text-5xl sm:text-7xl font-black text-[#f5f0e8] mb-4">
            {t("booking.title")}
          </h1>
          <p className="text-[rgba(245,240,232,0.6)] text-lg max-w-xl mx-auto">
            {t("booking.subtitle")}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Suspense fallback={<div className="text-[rgba(245,240,232,0.5)]">{t("common.loading")}</div>}>
              <BookingForm />
            </Suspense>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* WhatsApp CTA */}
            <div className="bg-[#222] border border-[rgba(37,211,102,0.3)] rounded p-6">
              <div className="font-heading text-xs tracking-widest uppercase text-[#25D366] mb-2">Quick Option</div>
              <h3 className="font-display text-xl font-bold text-[#f5f0e8] mb-3">{t("booking.whatsapp")}</h3>
              <p className="text-[rgba(245,240,232,0.55)] text-sm mb-4">
                Prefer to chat? Message us directly on WhatsApp and we'll sort everything out for you.
              </p>
              <a
                href={`https://wa.me/${SHOP_CONFIG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t("booking.whatsapp_message"))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn w-full justify-center"
                style={{ background: "#25D366", color: "#fff", border: "2px solid #25D366" }}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Chat on WhatsApp
              </a>
            </div>

            {/* Contact info */}
            <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6 space-y-4 text-sm">
              <div className="font-heading text-xs tracking-widest uppercase text-[#c9963a] mb-1">Contact Info</div>
              {[
                { label: "Phone", value: SHOP_CONFIG.phone },
                { label: "Address", value: "Street 240, BKK1\nPhnom Penh, Cambodia" },
                { label: "Hours", value: "Mon–Fri: 9:00–20:00\nSat: 8:00–21:00\nSun: 9:00–18:00" },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div className="text-[rgba(245,240,232,0.4)] text-xs mb-1">{label}</div>
                  <div className="text-[#f5f0e8] whitespace-pre-line leading-relaxed">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
