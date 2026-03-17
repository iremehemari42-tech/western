"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";

interface ServiceItem {
  id: string;
  icon: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  popular: boolean;
  category: string;
}

const INITIAL_SERVICES: ServiceItem[] = [
  { id: "mens-haircut",      icon: "✂️", name: "Men's Haircut",      description: "Precision cut tailored to your face shape and lifestyle.", price: 8,  duration: 30, popular: true,  category: "hair"  },
  { id: "haircut-beard",     icon: "🪒", name: "Haircut + Beard",     description: "Full haircut paired with expert beard shaping and hot towel finish.", price: 14, duration: 50, popular: true,  category: "combo" },
  { id: "kids-haircut",      icon: "👦", name: "Kids Haircut",        description: "Patient, fun service for boys under 12.", price: 6,  duration: 25, popular: false, category: "kids"  },
  { id: "wash-styling",      icon: "💈", name: "Wash + Styling",      description: "Deep cleanse, conditioning, blow-dry and expert styling.", price: 10, duration: 40, popular: false, category: "hair"  },
  { id: "mustache-grooming", icon: "🥸", name: "Mustache Grooming",   description: "Define and shape your mustache with precision.", price: 5,  duration: 20, popular: false, category: "beard" },
];

const CATEGORIES = ["hair", "beard", "combo", "kids", "extra"];
const ICONS = ["✂️","🪒","💈","👦","🥸","🧔","💇","⚡","🌟","🔥"];

const emptyService = (): ServiceItem => ({
  id: "", icon: "✂️", name: "", description: "", price: 0, duration: 30, popular: false, category: "hair",
});

export default function AdminServices() {
  const [items, setItems] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openNew = () => { setEditing(emptyService()); setIsNew(true); };
  const openEdit = (s: ServiceItem) => { setEditing({...s}); setIsNew(false); };

  const save = () => {
    if (!editing) return;
    if (!editing.name || !editing.price || !editing.duration) return;
    const id = editing.id || editing.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    if (isNew) {
      setItems(prev => [...prev, {...editing, id}]);
    } else {
      setItems(prev => prev.map(s => s.id === editing.id ? editing : s));
    }
    setEditing(null);
  };

  const remove = (id: string) => {
    setItems(prev => prev.filter(s => s.id !== id));
    setDeleteId(null);
  };

  const toggle = (id: string, field: "popular") => {
    setItems(prev => prev.map(s => s.id === id ? {...s, [field]: !s[field]} : s));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-1">Управление</div>
          <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">Услуги</h1>
        </div>
        <button onClick={openNew} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Добавить услугу
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {items.map(svc => (
          <div key={svc.id} className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded p-5 hover:border-[rgba(201,150,58,0.35)] transition-all group">
            <div className="flex items-start gap-4">
              <div className="text-3xl">{svc.icon}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-heading text-sm tracking-wide uppercase text-[#f5f0e8]">{svc.name}</h3>
                  {svc.popular && (
                    <span className="text-[9px] font-heading tracking-wider uppercase bg-[rgba(201,150,58,0.15)] text-[#c9963a] border border-[rgba(201,150,58,0.3)] px-2 py-0.5 rounded-sm">
                      Popular
                    </span>
                  )}
                </div>
                <p className="text-xs text-[rgba(245,240,232,0.5)] leading-relaxed mb-3">{svc.description}</p>
                <div className="flex items-center gap-4">
                  <span className="font-display text-xl font-bold text-[#c9963a]">${svc.price}</span>
                  <span className="text-xs text-[rgba(245,240,232,0.4)]">{svc.duration} мин</span>
                  <span className="text-xs bg-[rgba(255,255,255,0.05)] px-2 py-0.5 rounded text-[rgba(245,240,232,0.4)] capitalize">{svc.category}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(svc)} className="w-8 h-8 bg-[rgba(201,150,58,0.1)] border border-[rgba(201,150,58,0.2)] rounded flex items-center justify-center text-[#c9963a] hover:bg-[rgba(201,150,58,0.2)] transition-colors">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => toggle(svc.id, "popular")} title="Переключить Popular"
                  className="w-8 h-8 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] rounded flex items-center justify-center text-[rgba(245,240,232,0.5)] hover:text-[#c9963a] transition-colors text-xs">
                  ★
                </button>
                <button onClick={() => setDeleteId(svc.id)} className="w-8 h-8 bg-[rgba(139,26,42,0.1)] border border-[rgba(139,26,42,0.2)] rounded flex items-center justify-center text-[#e57373] hover:bg-[rgba(139,26,42,0.2)] transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Add Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.25)] rounded w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[rgba(201,150,58,0.15)]">
              <h2 className="font-display text-xl font-bold text-[#f5f0e8]">
                {isNew ? "Новая услуга" : "Редактировать услугу"}
              </h2>
              <button onClick={() => setEditing(null)} className="text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {/* Icon picker */}
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Иконка</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(ic => (
                    <button key={ic} onClick={() => setEditing(e => e ? {...e, icon: ic} : e)}
                      className={`w-10 h-10 text-xl rounded border transition-all ${editing.icon === ic ? "border-[#c9963a] bg-[rgba(201,150,58,0.15)]" : "border-[rgba(201,150,58,0.15)] bg-[#222] hover:border-[rgba(201,150,58,0.35)]"}`}>
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Название *</label>
                <input value={editing.name} onChange={e => setEditing(ed => ed ? {...ed, name: e.target.value} : ed)}
                  placeholder="Men's Haircut"
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Описание</label>
                <textarea value={editing.description} onChange={e => setEditing(ed => ed ? {...ed, description: e.target.value} : ed)}
                  rows={3} placeholder="Описание услуги..."
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none resize-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Цена ($) *</label>
                  <input type="number" min="0" value={editing.price} onChange={e => setEditing(ed => ed ? {...ed, price: Number(e.target.value)} : ed)}
                    className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
                </div>
                <div>
                  <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Длительность (мин) *</label>
                  <input type="number" min="5" step="5" value={editing.duration} onChange={e => setEditing(ed => ed ? {...ed, duration: Number(e.target.value)} : ed)}
                    className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
                </div>
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Категория</label>
                <select value={editing.category} onChange={e => setEditing(ed => ed ? {...ed, category: e.target.value} : ed)}
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none capitalize">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <button onClick={() => setEditing(ed => ed ? {...ed, popular: !ed.popular} : ed)}
                  className={`w-10 h-6 rounded-full transition-colors relative ${editing.popular ? "bg-[#c9963a]" : "bg-[#333]"}`}>
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${editing.popular ? "translate-x-5" : "translate-x-1"}`} />
                </button>
                <span className="text-sm text-[rgba(245,240,232,0.7)]">Показывать как Popular</span>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setEditing(null)} className="btn btn-outline flex-1 justify-center">Отмена</button>
                <button onClick={save} className="btn btn-primary flex-1 justify-center flex items-center gap-2">
                  <Check className="w-4 h-4" /> Сохранить
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(139,26,42,0.4)] rounded p-6 max-w-sm w-full text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <h3 className="font-display text-xl font-bold text-[#f5f0e8] mb-2">Удалить услугу?</h3>
            <p className="text-[rgba(245,240,232,0.5)] text-sm mb-6">Это действие нельзя отменить</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn btn-outline flex-1 justify-center">Отмена</button>
              <button onClick={() => remove(deleteId)} className="btn flex-1 justify-center" style={{background:"#8b1a2a",color:"#fff",border:"2px solid #8b1a2a"}}>Удалить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
