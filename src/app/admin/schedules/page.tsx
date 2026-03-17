"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useBarbers } from "@/hooks/useBarbers";
import { useI18n } from "@/i18n";
import { Plus, X, Save, Check } from "lucide-react";

const DAYS = [
  { key: 0, label: "Sunday"    },
  { key: 1, label: "Monday"    },
  { key: 2, label: "Tuesday"   },
  { key: 3, label: "Wednesday" },
  { key: 4, label: "Thursday"  },
  { key: 5, label: "Friday"    },
  { key: 6, label: "Saturday"  },
];

interface Schedule {
  id: string;
  barber_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_working: boolean;
}

interface Block {
  id: string;
  barber_id: string;
  date: string;
  start_time: string;
  end_time: string;
  reason: string;
}

export default function AdminSchedules() {
  const { t } = useI18n();
  const { barbers } = useBarbers();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedBarber, setSelectedBarber] = useState("");
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [showBlockForm, setShowBlockForm] = useState(false);
  const [blockForm, setBlockForm] = useState({ date: "", start_time: "12:00", end_time: "13:00", reason: "Lunch break" });
  const [activeTab, setActiveTab] = useState<"schedule" | "blocks">("schedule");

  const fetchData = useCallback(async () => {
    const [{ data: sch }, { data: blk }] = await Promise.all([
      supabase.from("barber_schedules").select("*").eq("barber_id", selectedBarber).order("day_of_week"),
      supabase.from("barber_blocks").select("*").eq("barber_id", selectedBarber).order("date"),
    ]);
    setSchedules((sch || []).map(s => ({ ...s, start_time: s.start_time.slice(0, 5), end_time: s.end_time.slice(0, 5) })));
    setBlocks(blk || []);
    setLoading(false);
  }, [selectedBarber]);

  useEffect(() => {
	  if (selectedBarber) fetchData();
	}, [fetchData, selectedBarber]);

	useEffect(() => {
	  if (barbers.length > 0 && !selectedBarber) {
		setSelectedBarber(barbers[0].id);
	  }
	}, [barbers, selectedBarber]);

  const updateSchedule = (dayOfWeek: number, field: string, value: string | boolean) => {
    setSchedules(prev => prev.map(s => s.day_of_week === dayOfWeek ? { ...s, [field]: value } : s));
  };

  const saveSchedules = async () => {
    for (const s of schedules) {
      await supabase.from("barber_schedules").upsert({
        id: s.id, barber_id: selectedBarber, day_of_week: s.day_of_week,
        start_time: s.start_time.slice(0, 5), end_time: s.end_time.slice(0, 5), is_working: s.is_working,
      });
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const addBlock = async () => {
    if (!blockForm.date || !blockForm.start_time || !blockForm.end_time) return;
    await supabase.from("barber_blocks").insert({
      barber_id: selectedBarber, date: blockForm.date,
      start_time: blockForm.start_time, end_time: blockForm.end_time,
      reason: blockForm.reason || "Blocked",
    });
    setShowBlockForm(false);
    setBlockForm({ date: "", start_time: "12:00", end_time: "13:00", reason: "Lunch break" });
    fetchData();
  };

  const deleteBlock = async (id: string) => {
    await supabase.from("barber_blocks").delete().eq("id", id);
    setBlocks(prev => prev.filter(b => b.id !== id));
  };

  const barber = barbers.find(b => b.id === selectedBarber);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-1">{t("admin.schedules")}</div>
          <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">{t("admin.schedules")}</h1>
        </div>
        {activeTab === "schedule" && (
          <button onClick={saveSchedules} className={"btn flex items-center gap-2 " + (saved ? "btn-primary" : "btn-ghost")}>
            {saved ? <><Check className="w-4 h-4" />{t("admin.saved")}</> : <><Save className="w-4 h-4" />{t("admin.save")}</>}
          </button>
        )}
        {activeTab === "blocks" && (
          <button onClick={() => setShowBlockForm(true)} className="btn btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />{t("admin.add_block")}
          </button>
        )}
      </div>

      {/* Barber selector */}
      <div className="flex flex-wrap gap-3 mb-6">
        {barbers.map(b => (
          <button key={b.id} onClick={() => setSelectedBarber(b.id)}
            className={"px-4 py-2 rounded border font-heading text-xs tracking-wide uppercase transition-all " + (selectedBarber === b.id ? "bg-[rgba(201,150,58,0.15)] border-[#c9963a] text-[#c9963a]" : "bg-[#222] border-[rgba(201,150,58,0.15)] text-[rgba(245,240,232,0.6)] hover:border-[rgba(201,150,58,0.35)]")}>
            {b.name.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-[rgba(201,150,58,0.15)]">
        {[
          { key: "schedule", label: t("admin.working_days") },
          { key: "blocks",   label: t("admin.blocks")       },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as "schedule" | "blocks")}
            className={"px-5 py-3 font-heading text-xs tracking-widest uppercase transition-all border-b-2 -mb-[1px] " + (activeTab === tab.key ? "text-[#c9963a] border-[#c9963a]" : "text-[rgba(245,240,232,0.45)] border-transparent hover:text-[#f5f0e8]")}>
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-[rgba(245,240,232,0.4)]">{t("common.loading")}</div>
      ) : (
        <>
          {activeTab === "schedule" && (
            <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[rgba(201,150,58,0.1)]">
                <div className="text-2xl">✂️</div>
                <div>
                  <div className="font-display text-lg font-bold text-[#f5f0e8]">{barber?.name}</div>
                  <div className="text-xs text-[rgba(245,240,232,0.45)]">{barber?.role}</div>
                </div>
              </div>
              {schedules.length === 0 ? (
                <div className="text-center py-8 text-[rgba(245,240,232,0.4)] text-sm">{t("admin.no_data")}</div>
              ) : (
                <div className="space-y-3">
                  {DAYS.map(({ key, label }) => {
                    const s = schedules.find(sc => sc.day_of_week === key);
                    if (!s) return null;
                    return (
                      <div key={key} className={"flex items-center gap-4 p-4 rounded border transition-all " + (!s.is_working ? "border-[rgba(139,26,42,0.2)] bg-[rgba(139,26,42,0.05)]" : "border-[rgba(201,150,58,0.1)] bg-[#1a1a1a]")}>
                        <div className="w-28 font-heading text-xs tracking-wide uppercase text-[rgba(245,240,232,0.7)]">{label}</div>
                        <button onClick={() => updateSchedule(key, "is_working", !s.is_working)}
                          className={"w-10 h-6 rounded-full transition-colors relative shrink-0 " + (s.is_working ? "bg-[#c9963a]" : "bg-[#444]")}>
                          <span className={"absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform " + (s.is_working ? "translate-x-4" : "translate-x-0")} />
                        </button>
                        {!s.is_working ? (
                          <span className="text-xs text-[rgba(245,240,232,0.35)] font-heading uppercase tracking-wider">{t("admin.day_off")}</span>
                        ) : (
                          <div className="flex items-center gap-3">
                            <input type="time" value={s.start_time} onChange={e => updateSchedule(key, "start_time", e.target.value)}
                              className="bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-3 py-1.5 text-[#f5f0e8] text-sm outline-none" />
                            <span className="text-[rgba(245,240,232,0.35)]">—</span>
                            <input type="time" value={s.end_time} onChange={e => updateSchedule(key, "end_time", e.target.value)}
                              className="bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-3 py-1.5 text-[#f5f0e8] text-sm outline-none" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "blocks" && (
            <div>
              {blocks.length === 0 ? (
                <div className="text-center py-12 text-[rgba(245,240,232,0.4)]">
                  <div className="text-4xl mb-3">🔓</div>
                  <p>{t("admin.no_blocks")}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {blocks.map(b => (
                    <div key={b.id} className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-4 flex items-center gap-4">
                      <div className="flex-1">
                        <div className="font-heading text-xs tracking-widest uppercase text-[#c9963a] mb-1">
                          {new Date(b.date).toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}
                        </div>
                        <div className="text-[#f5f0e8] text-sm font-medium">{b.start_time.slice(0,5)} — {b.end_time.slice(0,5)}</div>
                        <div className="text-[rgba(245,240,232,0.45)] text-xs mt-0.5">{b.reason}</div>
                      </div>
                      <button onClick={() => deleteBlock(b.id)} className="text-[rgba(245,240,232,0.3)] hover:text-[#e57373] transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {showBlockForm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.25)] rounded w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-[rgba(201,150,58,0.15)]">
              <h2 className="font-display text-xl font-bold text-[#f5f0e8]">{t("admin.add_block")}</h2>
              <button onClick={() => setShowBlockForm(false)} className="text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8]"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">{t("admin.barbers")}</label>
                <div className="text-[#f5f0e8] text-sm font-medium">{barber?.name}</div>
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">{t("admin.date")} *</label>
                <input type="date" value={blockForm.date} onChange={e => setBlockForm(f => ({...f, date: e.target.value}))}
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">From *</label>
                  <input type="time" value={blockForm.start_time} onChange={e => setBlockForm(f => ({...f, start_time: e.target.value}))}
                    className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
                </div>
                <div>
                  <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">To *</label>
                  <input type="time" value={blockForm.end_time} onChange={e => setBlockForm(f => ({...f, end_time: e.target.value}))}
                    className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
                </div>
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">{t("admin.reason")}</label>
                <input value={blockForm.reason} onChange={e => setBlockForm(f => ({...f, reason: e.target.value}))}
                  placeholder="Lunch, personal..."
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none placeholder-[rgba(245,240,232,0.25)]" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowBlockForm(false)} className="btn btn-outline flex-1 justify-center">{t("admin.cancel")}</button>
                <button onClick={addBlock} className="btn btn-primary flex-1 justify-center">{t("admin.add")}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
