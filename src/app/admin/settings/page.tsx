"use client";

import { useState, useEffect } from "react";
import { Check, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";

type DayKey = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

const DAYS: { key: DayKey; label: string }[] = [
  { key: "monday",    label: "Понедельник" },
  { key: "tuesday",   label: "Вторник"     },
  { key: "wednesday", label: "Среда"       },
  { key: "thursday",  label: "Четверг"     },
  { key: "friday",    label: "Пятница"     },
  { key: "saturday",  label: "Суббота"     },
  { key: "sunday",    label: "Воскресенье" },
];

interface HourEntry { open: string; close: string; closed: boolean; }
interface Settings {
  phone: string;
  whatsapp: string;
  address: string;
  email: string;
  instagram: string;
  hours: Record<DayKey, HourEntry>;
}

const DEFAULT: Settings = {
  phone: "+855 12 345 678",
  whatsapp: "+85512345678",
  address: "Street 240, BKK1, Phnom Penh, Cambodia",
  email: "hello@westernbarbershop.com",
  instagram: "westernbarbershop_pp",
  hours: {
    monday:    { open: "09:00", close: "20:00", closed: false },
    tuesday:   { open: "09:00", close: "20:00", closed: false },
    wednesday: { open: "09:00", close: "20:00", closed: false },
    thursday:  { open: "09:00", close: "20:00", closed: false },
    friday:    { open: "09:00", close: "21:00", closed: false },
    saturday:  { open: "08:00", close: "21:00", closed: false },
    sunday:    { open: "09:00", close: "18:00", closed: false },
  },
};

export default function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"general" | "hours" | "security">("general");
  const [password, setPassword] = useState("WesternBarber2025!");

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    const { data } = await supabase.from("settings").select("*");
    if (!data) { setLoading(false); return; }

    const map: Record<string, string> = {};
    data.forEach((row: { key: string; value: string }) => { map[row.key] = row.value; });

    const hours = { ...DEFAULT.hours };
    DAYS.forEach(({ key }) => {
      const val = map[`hours_${key}`];
      if (val) {
        if (val === "closed") {
          hours[key] = { open: "09:00", close: "18:00", closed: true };
        } else {
          const [open, close] = val.split("-");
          hours[key] = { open, close, closed: false };
        }
      }
    });

    setSettings({
      phone:     map.phone     || DEFAULT.phone,
      whatsapp:  map.whatsapp  || DEFAULT.whatsapp,
      address:   map.address   || DEFAULT.address,
      email:     map.email     || DEFAULT.email,
      instagram: map.instagram || DEFAULT.instagram,
      hours,
    });
    setLoading(false);
  };

  const handleSave = async () => {
	console.log("Saving settings...", settings);
    const updates = [
      { key: "phone",     value: settings.phone     },
      { key: "whatsapp",  value: settings.whatsapp  },
      { key: "address",   value: settings.address   },
      { key: "email",     value: settings.email     },
      { key: "instagram", value: settings.instagram },
    ];

    DAYS.forEach(({ key }) => {
      const h = settings.hours[key];
      updates.push({
        key: `hours_${key}`,
        value: h.closed ? "closed" : `${h.open}-${h.close}`,
      });
    });

    for (const item of updates) {
      await supabase.from("settings").upsert({ key: item.key, value: item.value, updated_at: new Date().toISOString() });
    }
	console.log("Settings saved!");
    setSaved(true);
	await fetchSettings();
	setTimeout(() => setSaved(false), 2500);
  };

  const updateHours = (day: DayKey, field: string, value: string | boolean) => {
    setSettings(s => ({
      ...s,
      hours: { ...s.hours, [day]: { ...s.hours[day], [field]: value } }
    }));
  };

  const tabs = [
    { key: "general",  label: "Основные"    },
    { key: "hours",    label: "Часы работы" },
    { key: "security", label: "Безопасность" },
  ] as const;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-[rgba(245,240,232,0.4)] font-heading tracking-wider uppercase text-sm">Загрузка...</div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-1">Конфигурация</div>
          <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">Настройки</h1>
        </div>
        <button onClick={handleSave} className={`btn flex items-center gap-2 transition-all ${saved ? "btn-primary" : "btn-ghost"}`}>
          {saved ? <><Check className="w-4 h-4" /> Сохранено!</> : <><Save className="w-4 h-4" /> Сохранить</>}
        </button>
      </div>

      <div className="flex gap-2 mb-6 border-b border-[rgba(201,150,58,0.15)]">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-3 font-heading text-xs tracking-widest uppercase transition-all border-b-2 -mb-[1px] ${
              activeTab === tab.key
                ? "text-[#c9963a] border-[#c9963a]"
                : "text-[rgba(245,240,232,0.45)] border-transparent hover:text-[#f5f0e8]"
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "general" && (
        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6 space-y-5">
          {[
            { label: "Телефон",            field: "phone",     placeholder: "+855 12 345 678" },
            { label: "WhatsApp (с кодом)", field: "whatsapp",  placeholder: "+85512345678"    },
            { label: "Адрес",              field: "address",   placeholder: "Street 240..."   },
            { label: "Email",              field: "email",     placeholder: "hello@..."       },
            { label: "Instagram",          field: "instagram", placeholder: "username"        },
          ].map(({ label, field, placeholder }) => (
            <div key={field}>
              <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">{label}</label>
              <input
                value={(settings as unknown as Record<string, string>)[field] || ""}
                onChange={e => setSettings(s => ({ ...s, [field]: e.target.value }))}
                placeholder={placeholder}
                className="w-full bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none transition-colors"
              />
            </div>
          ))}
        </div>
      )}

      {activeTab === "hours" && (
        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6">
          <div className="space-y-3">
            {DAYS.map(({ key, label }) => (
              <div key={key} className={`flex items-center gap-4 p-4 rounded border transition-all ${settings.hours[key].closed ? "border-[rgba(139,26,42,0.2)] bg-[rgba(139,26,42,0.05)]" : "border-[rgba(201,150,58,0.1)] bg-[#1a1a1a]"}`}>
                <div className="w-28 font-heading text-xs tracking-wide uppercase text-[rgba(245,240,232,0.7)]">{label}</div>
                <button onClick={() => updateHours(key, "closed", !settings.hours[key].closed)}
                  className={`w-10 h-6 rounded-full transition-colors relative shrink-0 ${!settings.hours[key].closed ? "bg-[#c9963a]" : "bg-[#444]"}`}>
                  <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${!settings.hours[key].closed ? "translate-x-4" : "translate-x-0"}`} />
                </button>
                {settings.hours[key].closed ? (
                  <span className="text-xs text-[rgba(245,240,232,0.35)] font-heading uppercase tracking-wider">Выходной</span>
                ) : (
                  <div className="flex items-center gap-3">
                    <input type="time" value={settings.hours[key].open} onChange={e => updateHours(key, "open", e.target.value)}
                      className="bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-3 py-1.5 text-[#f5f0e8] text-sm outline-none" />
                    <span className="text-[rgba(245,240,232,0.35)] text-sm">—</span>
                    <input type="time" value={settings.hours[key].close} onChange={e => updateHours(key, "close", e.target.value)}
                      className="bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-3 py-1.5 text-[#f5f0e8] text-sm outline-none" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "security" && (
        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6 space-y-5">
          <div className="bg-[rgba(201,150,58,0.08)] border border-[rgba(201,150,58,0.2)] rounded p-4 text-sm text-[rgba(245,240,232,0.65)]">
            ⚠️ После смены пароля обнови его в файле <code className="text-[#c9963a]">src/app/admin/page.tsx</code>
          </div>
          <div>
            <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Текущий пароль</label>
            <input type="text" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
          </div>
        </div>
      )}
    </div>
  );
}