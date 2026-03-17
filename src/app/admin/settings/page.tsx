"use client";

import { useState } from "react";
import { Check, Save } from "lucide-react";

interface ShopSettings {
  name: string;
  phone: string;
  whatsapp: string;
  address: string;
  email: string;
  instagram: string;
  password: string;
  hours: {
    monday: { open: string; close: string; closed: boolean };
    tuesday: { open: string; close: string; closed: boolean };
    wednesday: { open: string; close: string; closed: boolean };
    thursday: { open: string; close: string; closed: boolean };
    friday: { open: string; close: string; closed: boolean };
    saturday: { open: string; close: string; closed: boolean };
    sunday: { open: string; close: string; closed: boolean };
  };
}

type DayKey = keyof ShopSettings["hours"];

const DAYS: { key: DayKey; label: string }[] = [
  { key: "monday",    label: "Понедельник" },
  { key: "tuesday",   label: "Вторник"     },
  { key: "wednesday", label: "Среда"       },
  { key: "thursday",  label: "Четверг"     },
  { key: "friday",    label: "Пятница"     },
  { key: "saturday",  label: "Суббота"     },
  { key: "sunday",    label: "Воскресенье" },
];

const DEFAULT: ShopSettings = {
  name: "Western Barber Shop",
  phone: "+855 12 345 678",
  whatsapp: "+85512345678",
  address: "Street 240, BKK1, Phnom Penh, Cambodia",
  email: "hello@westernbarbershop.com",
  instagram: "westernbarbershop_pp",
  password: "WesternBarber2025!",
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
  const [settings, setSettings] = useState<ShopSettings>(DEFAULT);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "hours" | "security">("general");

  const handleSave = () => {
    // In production: save to Supabase or .env
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const updateHours = (day: DayKey, field: string, value: string | boolean) => {
    setSettings(s => ({
      ...s,
      hours: { ...s.hours, [day]: { ...s.hours[day], [field]: value } }
    }));
  };

  const tabs = [
    { key: "general",  label: "Основные"   },
    { key: "hours",    label: "Часы работы" },
    { key: "security", label: "Безопасность" },
  ] as const;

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

      {/* Tabs */}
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

      {/* General */}
      {activeTab === "general" && (
        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6 space-y-5">
          {[
            { label: "Название барбершопа", field: "name",      placeholder: "Western Barber Shop" },
            { label: "Телефон",             field: "phone",     placeholder: "+855 12 345 678"     },
            { label: "WhatsApp (с кодом)",  field: "whatsapp",  placeholder: "+85512345678"        },
            { label: "Адрес",               field: "address",   placeholder: "Street 240, BKK1..."  },
            { label: "Email",               field: "email",     placeholder: "hello@..."           },
            { label: "Instagram",           field: "instagram", placeholder: "username"            },
          ].map(({ label, field, placeholder }) => (
            <div key={field}>
              <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">{label}</label>
              <input
                value={(settings as unknown as Record<string,string>)[field] || ""}
                onChange={e => setSettings(s => ({...s, [field]: e.target.value}))}
                placeholder={placeholder}
                className="w-full bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none transition-colors"
              />
            </div>
          ))}
        </div>
      )}

      {/* Hours */}
      {activeTab === "hours" && (
        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6">
          <div className="space-y-3">
            {DAYS.map(({ key, label }) => (
              <div key={key} className={`flex items-center gap-4 p-4 rounded border transition-all ${settings.hours[key].closed ? "border-[rgba(139,26,42,0.2)] bg-[rgba(139,26,42,0.05)]" : "border-[rgba(201,150,58,0.1)] bg-[#1a1a1a]"}`}>
                <div className="w-28 font-heading text-xs tracking-wide uppercase text-[rgba(245,240,232,0.7)]">{label}</div>

                <button onClick={() => updateHours(key, "closed", !settings.hours[key].closed)}
                  className={`w-10 h-6 rounded-full transition-colors relative shrink-0 ${!settings.hours[key].closed ? "bg-[#c9963a]" : "bg-[#444]"}`}>
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${!settings.hours[key].closed ? "translate-x-5" : "translate-x-1"}`} />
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

      {/* Security */}
      {activeTab === "security" && (
        <div className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-6 space-y-5">
          <div className="bg-[rgba(201,150,58,0.08)] border border-[rgba(201,150,58,0.2)] rounded p-4 text-sm text-[rgba(245,240,232,0.65)]">
            ⚠️ После смены пароля обнови его также в файле <code className="text-[#c9963a]">src/app/admin/page.tsx</code> в строке с проверкой пароля.
          </div>
          <div>
            <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Пароль для входа в админку</label>
            <input
              type="text"
              value={settings.password}
              onChange={e => setSettings(s => ({...s, password: e.target.value}))}
              className="w-full bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none transition-colors"
            />
          </div>
          <div className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] rounded p-4">
            <div className="font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.4)] mb-3">Как изменить пароль</div>
            <ol className="text-sm text-[rgba(245,240,232,0.55)] space-y-1.5 list-decimal list-inside">
              <li>Открой файл <code className="text-[#c9963a]">src/app/admin/page.tsx</code></li>
              <li>Найди строку <code className="text-[#c9963a]">WesternBarber2025!</code></li>
              <li>Замени на новый пароль</li>
              <li>Сохрани и загрузи на сервер через <code className="text-[#c9963a]">git push</code></li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
