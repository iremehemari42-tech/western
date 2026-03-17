"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/i18n";
import { services } from "@/data/services";
import { Calendar, Users, DollarSign, TrendingUp, Clock } from "lucide-react";

interface Booking {
  id: string;
  client_name: string;
  service_name: string;
  barber_name: string;
  date: string;
  time: string;
  duration: number;
  status: string;
}

export default function AdminDashboard() {
  const { t } = useI18n();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("bookings").select("*").order("date", { ascending: false }).order("time", { ascending: true })
      .then(({ data }) => { setBookings(data || []); setLoading(false); });
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const todayBookings = bookings.filter(b => b.date === today && b.status !== "cancelled");
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weekBookings = bookings.filter(b => b.date >= weekStart.toISOString().split("T")[0] && b.status !== "cancelled");
  const totalRevenue = bookings.filter(b => b.status !== "cancelled").reduce((sum, b) => {
    const svc = services.find(s => s.nameKey.includes(b.service_name?.toLowerCase().replace(/ /g, "_")));
    return sum + (svc?.price || 0);
  }, 0);

  const upcomingToday = todayBookings.filter(b => b.time >= new Date().toTimeString().slice(0, 5)).slice(0, 5);

  const stats = [
    { icon: Calendar,   label: t("admin.today"),        value: todayBookings.length,                                        color: "#c9963a" },
    { icon: TrendingUp, label: t("admin.this_week"),     value: weekBookings.length,                                         color: "#25D366" },
    { icon: Users,      label: t("admin.total_clients"), value: bookings.filter(b => b.status !== "cancelled").length,       color: "#3b82f6" },
    { icon: DollarSign, label: t("admin.revenue"),       value: "$" + totalRevenue,                                          color: "#c9963a" },
  ];

  const serviceCounts: Record<string, number> = {};
  bookings.filter(b => b.status !== "cancelled").forEach(b => {
    serviceCounts[b.service_name] = (serviceCounts[b.service_name] || 0) + 1;
  });
  const popularServices = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const barberCounts: Record<string, number> = {};
  bookings.filter(b => b.status !== "cancelled").forEach(b => {
    barberCounts[b.barber_name] = (barberCounts[b.barber_name] || 0) + 1;
  });

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-[rgba(245,240,232,0.4)] font-heading tracking-wider uppercase text-sm">Loading...</div>
    </div>
  );

  return (
    <div>
      <div className="mb-8">
        <div className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-1">{t("admin.stats")}</div>
        <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">{t("admin.stats")}</h1>
        <p className="text-[rgba(245,240,232,0.45)] text-sm mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[rgba(245,240,232,0.45)] text-xs font-heading tracking-wide uppercase">{label}</span>
              <div className="w-8 h-8 rounded flex items-center justify-center" style={{ background: color + "20" }}>
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
            </div>
            <div className="font-display text-3xl font-bold" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6">
          <h2 className="font-heading text-sm tracking-[0.15em] uppercase text-[#f5f0e8] mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#c9963a]" />{t("admin.todays_schedule")}
          </h2>
          {upcomingToday.length === 0 ? (
            <p className="text-[rgba(245,240,232,0.35)] text-sm">{t("admin.no_upcoming")}</p>
          ) : (
            <div className="space-y-3">
              {upcomingToday.map(b => (
                <div key={b.id} className="flex items-center gap-3 p-3 bg-[#1a1a1a] rounded border border-[rgba(201,150,58,0.1)]">
                  <div className="w-14 text-center"><div className="font-heading text-sm text-[#c9963a]">{b.time}</div></div>
                  <div className="flex-1">
                    <div className="text-sm text-[#f5f0e8] font-medium">{b.client_name}</div>
                    <div className="text-xs text-[rgba(245,240,232,0.45)]">{b.service_name} · {b.barber_name}</div>
                  </div>
                  <div className="text-xs text-[rgba(245,240,232,0.35)]">{b.duration} min</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6">
          <h2 className="font-heading text-sm tracking-[0.15em] uppercase text-[#f5f0e8] mb-4">{t("admin.popular_services")}</h2>
          {popularServices.length === 0 ? (
            <p className="text-[rgba(245,240,232,0.35)] text-sm">{t("admin.no_data")}</p>
          ) : (
            <div className="space-y-3">
              {popularServices.map(([name, count]) => {
                const max = popularServices[0][1];
                return (
                  <div key={name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-[rgba(245,240,232,0.7)]">{name}</span>
                      <span className="text-[#c9963a] font-heading">{count}</span>
                    </div>
                    <div className="h-1.5 bg-[#333] rounded-full overflow-hidden">
                      <div className="h-full bg-[#c9963a] rounded-full" style={{ width: Math.round((count / max) * 100) + "%" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6 lg:col-span-2">
          <h2 className="font-heading text-sm tracking-[0.15em] uppercase text-[#f5f0e8] mb-4">{t("admin.barber_stats")}</h2>
          {Object.keys(barberCounts).length === 0 ? (
            <p className="text-[rgba(245,240,232,0.35)] text-sm">{t("admin.no_data")}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Object.entries(barberCounts).map(([name, count]) => (
                <div key={name} className="bg-[#1a1a1a] rounded border border-[rgba(201,150,58,0.1)] p-4 text-center">
                  <div className="text-2xl mb-2">✂️</div>
                  <div className="text-sm text-[#f5f0e8] font-medium mb-1">{name.split(" ")[0]}</div>
                  <div className="font-display text-2xl font-bold text-[#c9963a]">{count}</div>
                  <div className="text-xs text-[rgba(245,240,232,0.35)] mt-1">{t("admin.bookings")}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
