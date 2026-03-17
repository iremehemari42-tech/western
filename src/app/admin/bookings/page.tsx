"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { services } from "@/data/services";
import { barbers } from "@/data/barbers";
import { Plus, X, Search, Filter, Phone, Clock } from "lucide-react";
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

export default function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterBarber, setFilterBarber] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Form state
  const [form, setForm] = useState({
    serviceId: "", barberId: "", date: null as Date | null,
    time: "", clientName: "", clientPhone: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    const { data } = await supabase
      .from("bookings").select("*")
      .order("date", { ascending: false })
      .order("time", { ascending: true });
    setBookings(data || []);
    setLoading(false);
  };

  const cancelBooking = async (id: string) => {
    if (!confirm("Отменить запись?")) return;
    await supabase.from("bookings").update({ status: "cancelled" }).eq("id", id);
    fetchBookings();
  };

  const deleteBooking = async (id: string) => {
    if (!confirm("Удалить запись навсегда?")) return;
    await supabase.from("bookings").delete().eq("id", id);
    fetchBookings();
  };

  const handleSubmit = async () => {
    if (!form.serviceId || !form.barberId || !form.date || !form.time || !form.clientName || !form.clientPhone) {
      setFormError("Заполните все поля"); return;
    }
    setSubmitting(true); setFormError("");
    const svc = services.find(s => s.id === form.serviceId);
    const brb = barbers.find(b => b.id === form.barberId);
    const dateStr = format(form.date, "yyyy-MM-dd");

    // Check conflict
    const { data: existing } = await supabase.from("bookings")
      .select("time, duration").eq("barber_id", form.barberId)
      .eq("date", dateStr).neq("status", "cancelled");

    const [sh, sm] = form.time.split(":").map(Number);
    const slotMin = sh * 60 + sm;
    const newEnd = slotMin + (svc?.duration || 30);
    const conflict = (existing || []).some(b => {
      const [bh, bm] = b.time.split(":").map(Number);
      const bs = bh * 60 + bm; const be = bs + b.duration;
      return slotMin < be && newEnd > bs;
    });

    if (conflict) { setFormError("Это время уже занято"); setSubmitting(false); return; }

    const { error } = await supabase.from("bookings").insert({
      service_id: form.serviceId, service_name: svc?.nameKey.split(".")[1].replace(/_/g, " ") || form.serviceId,
      barber_id: form.barberId, barber_name: brb?.name || form.barberId,
      client_name: form.clientName, client_phone: form.clientPhone,
      date: dateStr, time: form.time, duration: svc?.duration || 30, status: "confirmed",
    });

    if (error) { setFormError("Ошибка при сохранении"); }
    else {
      // Sync to Google Calendar
      try {
        await fetch("/api/booking/calendar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service: svc?.nameKey || form.serviceId,
            barberName: brb?.name || form.barberId,
            clientName: form.clientName, clientPhone: form.clientPhone,
            date: dateStr, time: form.time, duration: svc?.duration || 30,
          }),
        });
      } catch { console.warn("Calendar sync skipped"); }
      setShowForm(false);
      setForm({ serviceId: "", barberId: "", date: null, time: "", clientName: "", clientPhone: "" });
      fetchBookings();
    }
    setSubmitting(false);
  };

  const filtered = bookings.filter(b => {
    if (search && !b.client_name.toLowerCase().includes(search.toLowerCase()) &&
        !b.client_phone.includes(search)) return false;
    if (filterDate && b.date !== filterDate) return false;
    if (filterBarber && b.barber_id !== filterBarber) return false;
    if (filterStatus && b.status !== filterStatus) return false;
    return true;
  });

  const statusColor = (s: string) => {
    if (s === "confirmed") return "bg-[rgba(37,211,102,0.15)] text-[#25D366] border-[rgba(37,211,102,0.3)]";
    if (s === "cancelled") return "bg-[rgba(139,26,42,0.15)] text-[#e57373] border-[rgba(139,26,42,0.3)]";
    return "bg-[rgba(201,150,58,0.15)] text-[#c9963a] border-[rgba(201,150,58,0.3)]";
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-1">Управление</div>
          <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">Записи</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Добавить запись
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-4 mb-6 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] rounded px-3 py-2 flex-1 min-w-[180px]">
          <Search className="w-4 h-4 text-[rgba(245,240,232,0.3)]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск по имени или телефону"
            className="bg-transparent text-[#f5f0e8] text-sm outline-none flex-1 placeholder-[rgba(245,240,232,0.25)]" />
        </div>
        <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)}
          className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] rounded px-3 py-2 text-[#f5f0e8] text-sm outline-none focus:border-[#c9963a]" />
        <select value={filterBarber} onChange={e => setFilterBarber(e.target.value)}
          className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] rounded px-3 py-2 text-[#f5f0e8] text-sm outline-none focus:border-[#c9963a]">
          <option value="">Все мастера</option>
          {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] rounded px-3 py-2 text-[#f5f0e8] text-sm outline-none focus:border-[#c9963a]">
          <option value="">Все статусы</option>
          <option value="confirmed">Подтверждено</option>
          <option value="cancelled">Отменено</option>
        </select>
        {(search || filterDate || filterBarber || filterStatus) && (
          <button onClick={() => { setSearch(""); setFilterDate(""); setFilterBarber(""); setFilterStatus(""); }}
            className="px-3 py-2 text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8] text-sm transition-colors">
            Сбросить
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-12 text-[rgba(245,240,232,0.4)]">Загрузка...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-[rgba(245,240,232,0.4)]">Записей не найдено</div>
      ) : (
        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[rgba(201,150,58,0.15)] bg-[#1a1a1a]">
                  {["Дата / Время","Клиент","Услуга","Мастер","Статус",""].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-heading text-[10px] tracking-[0.15em] uppercase text-[rgba(245,240,232,0.4)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => (
                  <tr key={b.id} className={`border-b border-[rgba(201,150,58,0.08)] hover:bg-[rgba(201,150,58,0.04)] transition-colors ${i % 2 === 0 ? "" : "bg-[rgba(255,255,255,0.01)]"}`}>
                    <td className="px-4 py-3">
                      <div className="text-sm text-[#f5f0e8] font-medium">{new Date(b.date).toLocaleDateString("ru-RU", { day: "numeric", month: "short" })}</div>
                      <div className="text-xs text-[#c9963a]">{b.time}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-[#f5f0e8]">{b.client_name}</div>
                      <div className="flex items-center gap-1 text-xs text-[rgba(245,240,232,0.4)]">
                        <Phone className="w-3 h-3" />{b.client_phone}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-[rgba(245,240,232,0.8)]">{b.service_name}</div>
                      <div className="flex items-center gap-1 text-xs text-[rgba(245,240,232,0.35)]">
                        <Clock className="w-3 h-3" />{b.duration} мин
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-[rgba(245,240,232,0.7)]">{b.barber_name}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-heading tracking-wider uppercase px-2 py-1 rounded border ${statusColor(b.status)}`}>
                        {b.status === "confirmed" ? "Подтверждено" : b.status === "cancelled" ? "Отменено" : b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {b.status !== "cancelled" && (
                          <button onClick={() => cancelBooking(b.id)}
                            className="text-xs text-[rgba(245,240,232,0.4)] hover:text-[#e57373] transition-colors font-heading tracking-wide uppercase">
                            Отменить
                          </button>
                        )}
                        <button onClick={() => deleteBooking(b.id)}
                          className="text-xs text-[rgba(245,240,232,0.3)] hover:text-[#e57373] transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-[rgba(201,150,58,0.1)] text-xs text-[rgba(245,240,232,0.35)]">
            Показано {filtered.length} из {bookings.length} записей
          </div>
        </div>
      )}

      {/* Add booking modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.25)] rounded w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[rgba(201,150,58,0.15)]">
              <h2 className="font-display text-xl font-bold text-[#f5f0e8]">Новая запись</h2>
              <button onClick={() => { setShowForm(false); setFormError(""); }} className="text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {formError && (
                <div className="bg-[rgba(139,26,42,0.2)] border border-[#8b1a2a] text-[#f5f0e8] text-sm px-4 py-2 rounded">{formError}</div>
              )}

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Услуга *</label>
                <select value={form.serviceId} onChange={e => setForm(f => ({...f, serviceId: e.target.value}))}
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none">
                  <option value="">Выберите услугу</option>
                  {services.map(s => <option key={s.id} value={s.id}>{s.nameKey.split(".")[1]?.replace(/_/g," ")} — ${s.price} ({s.duration} мин)</option>)}
                </select>
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Мастер *</label>
                <select value={form.barberId} onChange={e => setForm(f => ({...f, barberId: e.target.value}))}
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none">
                  <option value="">Выберите мастера</option>
                  {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Дата *</label>
                <DatePicker selected={form.date} onChange={date => setForm(f => ({...f, date, time: ""}))}
                  minDate={new Date()} dateFormat="dd.MM.yyyy" placeholderText="Выберите дату"
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Время *</label>
                <div className="grid grid-cols-5 gap-2">
                  {TIME_SLOTS.map(t => (
                    <button key={t} onClick={() => setForm(f => ({...f, time: t}))}
                      className={`py-2 rounded border text-xs font-heading transition-all ${form.time === t ? "bg-[#c9963a] text-[#1a1a1a] border-[#c9963a] font-bold" : "bg-[#222] border-[rgba(201,150,58,0.2)] text-[rgba(245,240,232,0.6)] hover:border-[#c9963a]"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Имя клиента *</label>
                <input value={form.clientName} onChange={e => setForm(f => ({...f, clientName: e.target.value}))}
                  placeholder="Иван Иванов"
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none placeholder-[rgba(245,240,232,0.25)]" />
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Телефон *</label>
                <input value={form.clientPhone} onChange={e => setForm(f => ({...f, clientPhone: e.target.value}))}
                  placeholder="+855 12 345 678"
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none placeholder-[rgba(245,240,232,0.25)]" />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => { setShowForm(false); setFormError(""); }} className="btn btn-outline flex-1 justify-center">Отмена</button>
                <button onClick={handleSubmit} disabled={submitting} className="btn btn-primary flex-1 justify-center">
                  {submitting ? "Сохранение..." : "Добавить запись"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
