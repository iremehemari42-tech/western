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
import { useBarbers } from "@/hooks/useBarbers";
import { SHOP_CONFIG } from "@/data/booking";
import { useSettings } from "@/hooks/useSettings";
import { useBooking } from "@/hooks/useBooking";

function BookingForm() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const {
    getAvailableSlots, createBooking,
    minDate, maxDate, isDateDisabled,
    formatDateDisplay, formatDateValue,
  } = useBooking();

  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<string>(searchParams.get("service") || "");
  const [selectedBarber, setSelectedBarber] = useState<string>(searchParams.get("barber") || "any");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("wbs_phone") || "";
    }
    return "";
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

  const { barbers } = useBarbers();
  const service = services.find((s) => s.id === selectedService);
  const barber = barbers.find((b) => b.id === selectedBarber);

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

  const findEarliestSlot = async () => {
    if (!service) return;
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateStr = formatDateValue(date);
      const slots = await getAvailableSlots(selectedBarber || "any", dateStr, service.duration);
      if (slots.length > 0) {
        setSelectedDate(date);
        setSelectedTime(slots[0]);
        setStep(4);
        return;
      }
    }
  };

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
      try {
        await fetch("/api/booking/calendar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service: t(service.nameKey),
            barberName: barberObj?.name || "Any Available",
            clientName, clientPhone, date: dateStr, time: selectedTime, duration: service.duration,
          }),
        });
      } catch { console.warn("Calendar sync skipped"); }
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
    t("booking.step1"), t("booking.step2"), t("booking.step3"),
    t("booking.step4"), t("booking.step5"),
  ];

  if (confirmed && selectedDate) {
    return (
      <div className="text-center py-16 max-w-lg mx-auto">
        <div className="w-20 h-20 bg-[rgba(201,150,58,0.15)] border-2 border-[#c9963a] rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-[#c9963a]" />
        </div>
        <h2 className="font-display text-3xl font-bold text-[#f5f0e8] mb-3">{t("booking.success_title")}</h2>
        <p className="text-[rgba(245,240,232,0.65)] mb-6">
          {t("booking.success_body", { date: formatDateDisplay(selectedDate), time: selectedTime })}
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
            href={"https://wa.me/" + SHOP_CONFIG.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent("Hi! I've just booked at Western Barber Shop:\n Date: " + formatDateDisplay(selectedDate) + " at " + selectedTime + "\n Service: " + (service ? t(service.nameKey) : "") + "\nName: " + clientName)}
            target="_blank" rel="noopener noreferrer"
            className="btn" style={{ background: "#25D366", color: "#fff", border: "2px solid #25D366" }}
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
                <div className={"w-8 h-8 rounded-full flex items-center justify-center text-xs font-heading font-bold transition-all " + (done ? "bg-[#c9963a] text-[#1a1a1a]" : active ? "bg-[#c9963a] text-[#1a1a1a] ring-4 ring-[rgba(201,150,58,0.3)]" : "bg-[#333] text-[rgba(245,240,232,0.4)]")}>
                  {done ? <CheckCircle className="w-4 h-4" /> : n}
                </div>
                <span className={"text-[10px] font-heading tracking-wide mt-1 hidden sm:block " + (active ? "text-[#c9963a]" : "text-[rgba(245,240,232,0.3)]")}>{label}</span>
              </div>
              {i < stepLabels.length - 1 && (
                <div className={"flex-1 h-[1px] mx-1 mb-4 transition-colors " + (done ? "bg-[#c9963a]" : "bg-[rgba(201,150,58,0.15)]")} />
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="bg-[rgba(139,26,42,0.2)] border border-[#8b1a2a] text-[#f5f0e8] text-sm px-4 py-3 rounded mb-6">{error}</div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <div>
          <h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-6">{t("booking.step1")}</h2>
          <div className="space-y-3">
            {services.map((svc) => (
              <button key={svc.id} onClick={() => { setSelectedService(svc.id); setSelectedTime(""); }}
                className={"w-full flex items-center justify-between p-5 rounded border transition-all text-left " + (selectedService === svc.id ? "border-[#c9963a] bg-[rgba(201,150,58,0.1)]" : "border-[rgba(201,150,58,0.15)] bg-[#222] hover:border-[rgba(201,150,58,0.35)]")}>
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{svc.icon}</span>
                  <div>
                    <div className="font-heading text-sm tracking-wide text-[#f5f0e8] uppercase">{t(svc.nameKey)}</div>
                    <div className="text-[rgba(245,240,232,0.5)] text-xs mt-0.5">{svc.duration} min</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {svc.popular && <span className="text-[9px] font-heading tracking-widest uppercase bg-[rgba(201,150,58,0.2)] text-[#c9963a] px-2 py-0.5 rounded-sm">{t("common.popular")}</span>}
                  <span className="font-display text-xl font-bold text-[#c9963a]">${svc.price}</span>
                  <div className={"w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 " + (selectedService === svc.id ? "border-[#c9963a] bg-[#c9963a]" : "border-[rgba(201,150,58,0.3)]")}>
                    {selectedService === svc.id && <div className="w-2 h-2 rounded-full bg-[#1a1a1a]" />}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div>
          <h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-6">{t("booking.step2")}</h2>
          <div className="space-y-3">
            <button onClick={() => setSelectedBarber("any")}
              className={"w-full flex items-center gap-4 p-5 rounded border transition-all text-left " + (selectedBarber === "any" ? "border-[#c9963a] bg-[rgba(201,150,58,0.1)]" : "border-[rgba(201,150,58,0.15)] bg-[#222] hover:border-[rgba(201,150,58,0.35)]")}>
              <div className="w-14 h-14 rounded-full bg-[#333] border-2 border-[rgba(201,150,58,0.3)] flex items-center justify-center text-2xl shrink-0">💈</div>
              <div className="flex-1">
                <div className="font-heading text-sm tracking-wide text-[#f5f0e8] uppercase">{t("booking.any_barber")}</div>
                <div className="text-[rgba(245,240,232,0.45)] text-xs">Best availability</div>
              </div>
              <div className={"w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 " + (selectedBarber === "any" ? "border-[#c9963a] bg-[#c9963a]" : "border-[rgba(201,150,58,0.3)]")}>
                {selectedBarber === "any" && <div className="w-2 h-2 rounded-full bg-[#1a1a1a]" />}
              </div>
            </button>
            {barbers.map((b) => (
              <button key={b.id} onClick={() => setSelectedBarber(b.id)}
                className={"w-full flex items-center gap-4 p-5 rounded border transition-all text-left " + (selectedBarber === b.id ? "border-[#c9963a] bg-[rgba(201,150,58,0.1)]" : "border-[rgba(201,150,58,0.15)] bg-[#222] hover:border-[rgba(201,150,58,0.35)]")}>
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
                <div className={"w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 " + (selectedBarber === b.id ? "border-[#c9963a] bg-[#c9963a]" : "border-[rgba(201,150,58,0.3)]")}>
                  {selectedBarber === b.id && <div className="w-2 h-2 rounded-full bg-[#1a1a1a]" />}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div>
          <h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-6">{t("booking.step3")}</h2>
          <div className="flex justify-center">
            <DatePicker
              selected={selectedDate}
              onChange={(date) => { setSelectedDate(date); setSelectedTime(""); }}
              inline minDate={minDate} maxDate={maxDate} filterDate={(d) => !isDateDisabled(d)}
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

      {/* STEP 4 */}
		{step === 4 && (
		  <div>
			<h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-4">{t("booking.step4")}</h2>

			{/* Selected date banner */}
			{selectedDate && (
			  <div className="flex items-center gap-3 bg-[rgba(201,150,58,0.1)] border border-[rgba(201,150,58,0.3)] rounded px-5 py-3 mb-6">
				<Calendar className="w-5 h-5 text-[#c9963a] shrink-0" />
				<div>
				  <div className="font-heading text-[10px] tracking-widest uppercase text-[rgba(245,240,232,0.45)]">Selected date</div>
				  <div className="font-display text-lg font-bold text-[#c9963a]">
					{selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
				  </div>
				</div>
				<button onClick={() => setStep(3)} className="ml-auto text-xs font-heading tracking-wider uppercase text-[rgba(245,240,232,0.4)] hover:text-[#c9963a] transition-colors">
				  Change
				</button>
			  </div>
			)}
          {availableSlots.length === 0 ? (
			  <div className="text-center text-[rgba(245,240,232,0.5)] py-10">
				<Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
				<p>{t("booking.no_slots")}</p>
				<div className="flex gap-3 justify-center mt-4">
				  <button onClick={() => setStep(3)} className="btn btn-ghost text-xs">Change Date</button>
				  <button onClick={findEarliestSlot} className="btn btn-primary text-xs">⚡ Earliest Available</button>
				</div>
			  </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {availableSlots.map((slot) => (
                <button key={slot} onClick={() => setSelectedTime(slot)}
                  className={"py-3 rounded border font-heading text-sm tracking-wider transition-all " + (selectedTime === slot ? "border-[#c9963a] bg-[#c9963a] text-[#1a1a1a] font-bold" : "border-[rgba(201,150,58,0.2)] bg-[#222] text-[rgba(245,240,232,0.7)] hover:border-[#c9963a] hover:text-[#c9963a]")}>
                  {slot}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 5 */}
      {step === 5 && (
        <div>
          <h2 className="font-heading text-xl tracking-wide text-[#f5f0e8] uppercase mb-6">{t("booking.step5")}</h2>
          <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-5 mb-6 space-y-2 text-sm">
            {[
              { label: "Service", value: service ? t(service.nameKey) + " — $" + service.price : "" },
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
              <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.6)] mb-2">{t("booking.name_label")} *</label>
              <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)}
                placeholder={t("booking.name_placeholder")}
                className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] font-body text-sm outline-none transition-colors placeholder-[rgba(245,240,232,0.25)]" />
            </div>
            <div>
              <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.6)] mb-2">{t("booking.phone_label")} *</label>
              <input type="tel" value={clientPhone}
                onChange={(e) => { setClientPhone(e.target.value); localStorage.setItem("wbs_phone", e.target.value); }}
                placeholder={t("booking.phone_placeholder")}
                className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] font-body text-sm outline-none transition-colors placeholder-[rgba(245,240,232,0.25)]" />
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between mt-10 pt-6 border-t border-[rgba(201,150,58,0.15)]">
        <button onClick={() => setStep((s) => Math.max(1, s - 1))}
          className={"btn btn-outline text-xs " + (step === 1 ? "opacity-0 pointer-events-none" : "")}>
          <ChevronLeft className="w-4 h-4" />
          {t("common.back")}
        </button>

        <div className="flex gap-2 items-center">
          {step === 3 && (
            <button onClick={findEarliestSlot} className="btn btn-ghost text-xs flex items-center gap-2">
              ⚡ Earliest Available
            </button>
          )}
          {step < 5 ? (
            <button onClick={() => setStep((s) => Math.min(5, s + 1))} disabled={!canProceed[step - 1]}
              className={"btn btn-primary text-xs " + (!canProceed[step - 1] ? "opacity-40 cursor-not-allowed" : "")}>
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting || !canProceed[4]}
              className={"btn btn-primary text-xs " + (submitting || !canProceed[4] ? "opacity-60 cursor-not-allowed" : "")}>
              {submitting ? t("booking.submitting") : t("booking.confirm")}
              {!submitting && <CheckCircle className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  const { t } = useI18n();
  const { settings } = useSettings();

  return (
    <div className="min-h-screen bg-[#1a1a1a] pt-28">
      <div className="relative bg-[#111] border-b border-[rgba(201,150,58,0.15)] py-20 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 barber-stripe" />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(201,150,58,0.07) 0%, transparent 70%)" }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="badge justify-center">{t("booking.badge")}</div>
          <h1 className="font-display text-5xl sm:text-7xl font-black text-[#f5f0e8] mb-4">{t("booking.title")}</h1>
          <p className="text-[rgba(245,240,232,0.6)] text-lg max-w-xl mx-auto">{t("booking.subtitle")}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <Suspense fallback={<div className="text-[rgba(245,240,232,0.5)]">{t("common.loading")}</div>}>
              <BookingForm />
            </Suspense>
          </div>

          <div className="space-y-6">
            <div className="bg-[#222] border border-[rgba(37,211,102,0.3)] rounded p-6">
              <div className="font-heading text-xs tracking-widest uppercase text-[#25D366] mb-2">Quick Option</div>
              <h3 className="font-display text-xl font-bold text-[#f5f0e8] mb-3">{t("booking.whatsapp")}</h3>
              <p className="text-[rgba(245,240,232,0.55)] text-sm mb-4">Prefer to chat? Message us directly on WhatsApp.</p>
              <a href={"https://wa.me/" + settings.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(t("booking.whatsapp_message"))}
                target="_blank" rel="noopener noreferrer"
                className="btn w-full justify-center" style={{ background: "#25D366", color: "#fff", border: "2px solid #25D366" }}>
                Chat on WhatsApp
              </a>
            </div>

            <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6 space-y-4 text-sm">
              <div className="font-heading text-xs tracking-widest uppercase text-[#c9963a] mb-1">Contact Info</div>
              {[
				  { label: "Phone",   value: settings.phone },
				  { label: "Address", value: settings.address },
				  { label: "Hours", value: Object.entries(settings.hours).map(([day, h]) => {
					  const labels: Record<string, string> = {
						monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday",
						thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday"
					  };
					  return labels[day] + ": " + (h.closed ? "Closed" : h.open + " – " + h.close);
					}).join("\n") },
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
