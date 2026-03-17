"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { services } from "@/data/services";
import { barbers } from "@/data/barbers";
import { Plus, X, Search, Phone, Clock, Calendar, ChevronDown, RefreshCw, Check } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";

interface Booking {
  id: string;
  client_name: string;
  client_phone: string;
  service_id: string;
  service_name: string;
  barber_id: string;
  barber_name: string;
  date: string;
  time: string;
  duration: number;
  status: string;
  created_at: string;
}

const TIME_SLOTS = [
  "08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30",
  "12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30",
  "16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30","20:00",
];

const STATUSES = [
  { key: "pending",   label: "Ожидает",      color: "bg-[rgba(201,150,58,0.15)] text-[#c9963a] border-[rgba(201,150,58,0.3)]"    },
  { key: "confirmed", label: "Подтверждено", color: "bg-[rgba(37,211,102,0.15)] text-[#25D366] border-[rgba(37,211,102,0.3)]"    },
  { key: "arrived",   label: "Пришёл",       color: "bg-[rgba(59,130,246,0.15)] text-[#60a5fa] border-[rgba(59,130,246,0.3)]"    },
  { key: "no-show",   label: "Не пришёл",    color: "bg-[rgba(239,68,68,0.15)] text-[#f87171] border-[rgba(239,68,68,0.3)]"      },
  { key: "cancelled", label: "Отменено",     color: "bg-[rgba(139,26,42,0.15)] text-[#e57373] border-[rgba(139,26,42,0.3)]"      },
];

const getStatus = (key: string) => STATUSES.find(s => s.key === key) || STATUSES[0];

export default function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterBarber, setFilterBarber] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [openStatusMenu, setOpenStatusMenu] = useState<string | null>(null);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<Date | null>(null);
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduling, setRescheduling] = useState(false);
  const [form, setForm] = useState({ serviceId: "", barberId: "", date: null as Date | null, time: "", clientName: "", clientPhone: "" });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchBookings = useCallback(async () => {
    const { data } = await supabase.from("bookings").select("*").order("date", { ascending: false }).order("time", { ascending: true });
    setBookings(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("bookings").update({ status }).eq("id", id);
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    setOpenStatusMenu(null);
  };

  const deleteBooking = async (id: string) => {
    if (!confirm("Удалить запись навсегда?")) return;
    await supabase.from("bookings").delete().eq("id", id);
    setBookings(prev => prev.filter(b => b.id !== id));
  };

  const handleReschedule = async () => {
    if (!rescheduleDate || !rescheduleTime || !rescheduleId) return;
    setRescheduling(true);
    const dateStr = format(rescheduleDate, "yyyy-MM-dd");
    const booking = bookings.find(b => b.id === rescheduleId);
    if (!booking) return;

    const { data: existing } = await supabase.from("bookings").select("time, duration").eq("barber_id", booking.barber_id).eq("date", dateStr).neq("status", "cancelled").neq("id", rescheduleId);
    const [sh, sm] = rescheduleTime.split(":").map(Number);
    const slotMin = sh * 60 + sm;
    const newEnd = slotMin + booking.duration;
    const conflict = (existing || []).some(b => {
      const [bh, bm] = b.time.split(":").map(Number);
      const bs = bh * 60 + bm;
      return slotMin < bs + b.duration && newEnd > bs;
    });

    if (conflict) { alert("Это время уже занято!"); setRescheduling(false); return; }

    await supabase.from("bookings").update({ date: dateStr, time: rescheduleTime }).eq("id", rescheduleId);
    try {
      await fetch("/api/booking/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service: booking.service_name, barberName: booking.barber_name, clientName: booking.client_name, clientPhone: booking.client_phone, date: dateStr, time: rescheduleTime, duration: booking.duration }),
      });
    } catch { console.warn("Calendar sync skipped"); }

    setRescheduleId(null); setRescheduleDate(null); setRescheduleTime(""); setRescheduling(false);
    fetchBookings();
  };

  const handleSubmit = async () => {
    if (!form.serviceId || !form.barberId || !form.date || !form.time || !form.clientName || !form.clientPhone) { setFormError("Заполните все поля"); return; }
    setSubmitting(true); setFormError("");
    const svc = services.find(s => s.id === form.serviceId);
    const brb = barbers.find(b => b.id === form.barberId);
    const dateStr = format(form.date, "yyyy-MM-dd");
    const { data: existing } = await supabase.from("bookings").select("time, duration").eq("barber_id", form.barberId).eq("date", dateStr).neq("status", "cancelled");
    const [sh, sm] = form.time.split(":").map(Number);
    const slotMin = sh * 60 + sm;
    const newEnd = slotMin + (svc?.duration || 30);
    const conflict = (existing || []).some(b => { const [bh, bm] = b.time.split(":").map(Number); const bs = bh * 60 + bm; return slotMin < bs + b.duration && newEnd > bs; });
    if (conflict) { setFormError("Это время уже занято"); setSubmitting(false); return; }
    const { error } = await supabase.from("bookings").insert({ service_id: form.serviceId, service_name: svc?.nameKey.split(".")[1]?.replace(/_/g, " ") || form.serviceId, barber_id: form.barberId, barber_name: brb?.name || form.barberId, client_name: form.clientName, client_phone: form.clientPhone, date: dateStr, time: form.time, duration: svc?.duration || 30, status: "confirmed" });
    if (error) { setFormError("Ошибка при сохранении"); }
    else {
      try { await fetch("/api/booking/calendar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service: svc?.nameKey || form.serviceId, barberName: brb?.name || form.barberId, clientName: form.clientName, clientPhone: form.clientPhone, date: dateStr, time: form.time, duration: svc?.duration || 30 }) }); } catch { console.warn("Calendar sync skipped"); }
      setShowForm(false); setForm({ serviceId: "", barberId: "", date: null, time: "", clientName: "", clientPhone: "" }); fetchBookings();
    }
    setSubmitting(false);
  };

  const filtered = bookings.filter(b => {
    if (search && !b.client_name.toLowerCase().includes(search.toLowerCase()) && !b.client_phone.includes(search)) return false;
    if (filterDate && b.date !== filterDate) return false;
    if (filterBarber && b.barber_id !== filterBarber) return false;
    if (filterStatus && b.status !== filterStatus) return false;
    return true;
  });

  const rescheduleBooking = bookings.find(b => b.id === rescheduleId);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-1">Управление</div>
          <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">Записи</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchBookings} className="btn btn-outline text-xs py-2 px-3"><RefreshCw className="w-4 h-4" /></button>
          <button onClick={() => setShowForm(true)} className="btn btn-primary flex items-center gap-2 text-xs"><Plus className="w-4 h-4" /> Добавить</button>
        </div>
      </div>

      <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-3 mb-5 flex flex-wrap gap-2">
        <div className="flex items-center gap-2 bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] rounded px-3 py-2 flex-1 min-w-[160px]">
          <Search className="w-4 h-4 text-[rgba(245,240,232,0.3)] shrink-0" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Имя или телефон" className="bg-transparent text-[#f5f0e8] text-sm outline-none flex-1 placeholder-[rgba(245,240,232,0.25)]" />
        </div>
        <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] rounded px-3 py-2 text-[#f5f0e8] text-sm outline-none focus:border-[#c9963a]" />
        <select value={filterBarber} onChange={e => setFilterBarber(e.target.value)} className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] rounded px-3 py-2 text-[#f5f0e8] text-sm outline-none focus:border-[#c9963a]">
          <option value="">Все мастера</option>
          {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] rounded px-3 py-2 text-[#f5f0e8] text-sm outline-none focus:border-[#c9963a]">
          <option value="">Все статусы</option>
          {STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        {(search || filterDate || filterBarber || filterStatus) && (
          <button onClick={() => { setSearch(""); setFilterDate(""); setFilterBarber(""); setFilterStatus(""); }} className="px-3 py-2 text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8] text-sm transition-colors">Сбросить</button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-[rgba(245,240,232,0.4)]">Загрузка...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-[rgba(245,240,232,0.4)]">Записей не найдено</div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-[#222] border border-[rgba(201,150,58,0.15)] rounded overflow-visible">
            <div style={{overflowX: "auto", overflowY: "visible"}}>
              <table className="w-full" style={{borderCollapse: "separate"}}>
                <thead>
                  <tr className="border-b border-[rgba(201,150,58,0.15)] bg-[#1a1a1a]">
                    {["Дата / Время","Клиент","Услуга","Мастер","Статус","Действия"].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-heading text-[10px] tracking-[0.15em] uppercase text-[rgba(245,240,232,0.4)]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b, i) => {
                    const st = getStatus(b.status);
                    return (
                      <tr key={b.id} className={`border-b border-[rgba(201,150,58,0.08)] hover:bg-[rgba(201,150,58,0.04)] transition-colors ${i % 2 === 0 ? "" : "bg-[rgba(255,255,255,0.01)]"}`}>
                        <td className="px-4 py-3">
                          <div className="text-sm text-[#f5f0e8] font-medium">{new Date(b.date).toLocaleDateString("ru-RU", { day: "numeric", month: "short" })}</div>
                          <div className="text-xs text-[#c9963a]">{b.time}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-[#f5f0e8]">{b.client_name}</div>
                          <div className="flex items-center gap-1 text-xs text-[rgba(245,240,232,0.4)]"><Phone className="w-3 h-3" />{b.client_phone}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-[rgba(245,240,232,0.8)]">{b.service_name}</div>
                          <div className="flex items-center gap-1 text-xs text-[rgba(245,240,232,0.35)]"><Clock className="w-3 h-3" />{b.duration} мин</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-[rgba(245,240,232,0.7)]">{b.barber_name}</td>
                        <td className="px-4 py-3">
                          <div className="relative">
                            <button onClick={() => setOpenStatusMenu(openStatusMenu === b.id ? null : b.id)} className={"flex items-center gap-1 text-[10px] font-heading tracking-wider uppercase px-2 py-1 rounded border " + st.color}>
                              {st.label}<ChevronDown className="w-3 h-3" />
                            </button>
                            {openStatusMenu === b.id && (
                              <div className="absolute bottom-full left-0 mb-1 w-36 bg-[#222] border border-[rgba(201,150,58,0.2)] rounded shadow-xl z-50 overflow-hidden">
                                {STATUSES.map(s => (
                                  <button key={s.key} onClick={() => updateStatus(b.id, s.key)} className={"w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-[rgba(201,150,58,0.1)] transition-colors " + (b.status === s.key ? "text-[#c9963a]" : "text-[rgba(245,240,232,0.7)]")}>
                                    {b.status === s.key ? <Check className="w-3 h-3" /> : <span className="w-3" />}{s.label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => { setRescheduleId(b.id); setRescheduleDate(null); setRescheduleTime(""); }} className="text-xs text-[rgba(245,240,232,0.4)] hover:text-[#c9963a] transition-colors font-heading tracking-wide uppercase">Перенести</button>
                            <button onClick={() => deleteBooking(b.id)} className="text-xs text-[rgba(245,240,232,0.3)] hover:text-[#e57373] transition-colors"><X className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-[rgba(201,150,58,0.1)] text-xs text-[rgba(245,240,232,0.35)]">Показано {filtered.length} из {bookings.length} записей</div>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map(b => {
              const st = getStatus(b.status);
              return (
                <div key={b.id} className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-display text-base font-bold text-[#f5f0e8]">{b.client_name}</div>
                      <div className="flex items-center gap-1 text-xs text-[rgba(245,240,232,0.45)] mt-0.5"><Phone className="w-3 h-3" />{b.client_phone}</div>
                    </div>
                    <div className="relative">
                      <button onClick={() => setOpenStatusMenu(openStatusMenu === b.id ? null : b.id)} className={"flex items-center gap-1 text-[10px] font-heading tracking-wider uppercase px-2 py-1 rounded border " + st.color}>
                        {st.label}<ChevronDown className="w-3 h-3" />
                      </button>
                      {openStatusMenu === b.id && (
                        <div className="absolute top-full right-0 mt-1 w-36 bg-[#222] border border-[rgba(201,150,58,0.2)] rounded shadow-xl z-20 overflow-hidden">
                          {STATUSES.map(s => (
                            <button key={s.key} onClick={() => updateStatus(b.id, s.key)} className={"w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-[rgba(201,150,58,0.1)] transition-colors " + (b.status === s.key ? "text-[#c9963a]" : "text-[rgba(245,240,232,0.7)]")}>
                              {b.status === s.key ? <Check className="w-3 h-3" /> : <span className="w-3" />}{s.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-[#1a1a1a] rounded p-2"><div className="text-[10px] text-[rgba(245,240,232,0.35)] uppercase tracking-wider mb-0.5">Дата</div><div className="text-sm text-[#f5f0e8]">{new Date(b.date).toLocaleDateString("ru-RU", { day: "numeric", month: "short" })}</div></div>
                    <div className="bg-[#1a1a1a] rounded p-2"><div className="text-[10px] text-[rgba(245,240,232,0.35)] uppercase tracking-wider mb-0.5">Время</div><div className="text-sm text-[#c9963a] font-bold">{b.time}</div></div>
                    <div className="bg-[#1a1a1a] rounded p-2"><div className="text-[10px] text-[rgba(245,240,232,0.35)] uppercase tracking-wider mb-0.5">Услуга</div><div className="text-xs text-[#f5f0e8]">{b.service_name}</div></div>
                    <div className="bg-[#1a1a1a] rounded p-2"><div className="text-[10px] text-[rgba(245,240,232,0.35)] uppercase tracking-wider mb-0.5">Мастер</div><div className="text-xs text-[#f5f0e8]">{b.barber_name.split(" ")[0]}</div></div>
                  </div>
                  <div className="flex gap-2 pt-2 border-t border-[rgba(201,150,58,0.1)]">
                    <a href={"tel:" + b.client_phone} className="flex-1 btn btn-outline text-xs py-2 justify-center flex items-center gap-1"><Phone className="w-3 h-3" /> Позвонить</a>
                    <button onClick={() => { setRescheduleId(b.id); setRescheduleDate(null); setRescheduleTime(""); }} className="flex-1 btn btn-ghost text-xs py-2 justify-center flex items-center gap-1"><Calendar className="w-3 h-3" /> Перенести</button>
                    <button onClick={() => deleteBooking(b.id)} className="w-9 h-9 flex items-center justify-center text-[rgba(245,240,232,0.3)] hover:text-[#e57373] transition-colors border border-[rgba(255,255,255,0.08)] rounded"><X className="w-4 h-4" /></button>
                  </div>
                </div>
              );
            })}
            <div className="text-center text-xs text-[rgba(245,240,232,0.35)] py-2">{filtered.length} из {bookings.length} записей</div>
          </div>
        </>
      )}

      {/* Add booking modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.25)] rounded w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[rgba(201,150,58,0.15)]">
              <h2 className="font-display text-xl font-bold text-[#f5f0e8]">Новая запись</h2>
              <button onClick={() => { setShowForm(false); setFormError(""); }} className="text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8]"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              {formError && <div className="bg-[rgba(139,26,42,0.2)] border border-[#8b1a2a] text-[#f5f0e8] text-sm px-4 py-2 rounded">{formError}</div>}
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Услуга *</label>
                <select value={form.serviceId} onChange={e => setForm(f => ({...f, serviceId: e.target.value}))} className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none">
                  <option value="">Выберите услугу</option>
                  {services.map(s => <option key={s.id} value={s.id}>{s.nameKey.split(".")[1]?.replace(/_/g," ")} — ${s.price} ({s.duration} мин)</option>)}
                </select>
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Мастер *</label>
                <select value={form.barberId} onChange={e => setForm(f => ({...f, barberId: e.target.value}))} className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none">
                  <option value="">Выберите мастера</option>
                  {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Дата *</label>
                <DatePicker selected={form.date} onChange={date => setForm(f => ({...f, date, time: ""}))} minDate={new Date()} dateFormat="dd.MM.yyyy" placeholderText="Выберите дату" className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Время *</label>
                <div className="grid grid-cols-5 gap-2">
                  {TIME_SLOTS.map(t => (
                    <button key={t} onClick={() => setForm(f => ({...f, time: t}))} className={"py-2 rounded border text-xs font-heading transition-all " + (form.time === t ? "bg-[#c9963a] text-[#1a1a1a] border-[#c9963a] font-bold" : "bg-[#222] border-[rgba(201,150,58,0.2)] text-[rgba(245,240,232,0.6)] hover:border-[#c9963a]")}>{t}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Имя клиента *</label>
                <input value={form.clientName} onChange={e => setForm(f => ({...f, clientName: e.target.value}))} placeholder="Иван Иванов" className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none placeholder-[rgba(245,240,232,0.25)]" />
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Телефон *</label>
                <input value={form.clientPhone} onChange={e => setForm(f => ({...f, clientPhone: e.target.value}))} placeholder="+855 12 345 678" className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none placeholder-[rgba(245,240,232,0.25)]" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => { setShowForm(false); setFormError(""); }} className="btn btn-outline flex-1 justify-center">Отмена</button>
                <button onClick={handleSubmit} disabled={submitting} className="btn btn-primary flex-1 justify-center">{submitting ? "Сохранение..." : "Добавить"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule modal */}
      {rescheduleId && rescheduleBooking && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.25)] rounded w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[rgba(201,150,58,0.15)]">
              <h2 className="font-display text-xl font-bold text-[#f5f0e8]">Перенести запись</h2>
              <button onClick={() => setRescheduleId(null)} className="text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8]"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-4 text-sm space-y-1">
                <div className="text-[rgba(245,240,232,0.45)] text-xs uppercase tracking-wider mb-2">Текущая запись</div>
                <div className="text-[#f5f0e8]">{rescheduleBooking.client_name} — {rescheduleBooking.service_name}</div>
                <div className="text-[#c9963a]">{new Date(rescheduleBooking.date).toLocaleDateString("ru-RU")} в {rescheduleBooking.time}</div>
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Новая дата</label>
                <DatePicker selected={rescheduleDate} onChange={date => { setRescheduleDate(date); setRescheduleTime(""); }} minDate={new Date()} dateFormat="dd.MM.yyyy" placeholderText="Выберите дату" className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Новое время</label>
                <div className="grid grid-cols-5 gap-2">
                  {TIME_SLOTS.map(t => (
                    <button key={t} onClick={() => setRescheduleTime(t)} className={"py-2 rounded border text-xs font-heading transition-all " + (rescheduleTime === t ? "bg-[#c9963a] text-[#1a1a1a] border-[#c9963a] font-bold" : "bg-[#222] border-[rgba(201,150,58,0.2)] text-[rgba(245,240,232,0.6)] hover:border-[#c9963a]")}>{t}</button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setRescheduleId(null)} className="btn btn-outline flex-1 justify-center">Отмена</button>
                <button onClick={handleReschedule} disabled={rescheduling || !rescheduleDate || !rescheduleTime} className={"btn btn-primary flex-1 justify-center " + (!rescheduleDate || !rescheduleTime ? "opacity-40" : "")}>
                  {rescheduling ? "Перенос..." : "Подтвердить перенос"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {openStatusMenu && <div className="fixed inset-0 z-10" onClick={() => setOpenStatusMenu(null)} />}
    </div>
  );
}
