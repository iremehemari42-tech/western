"use client";

import { useState, useEffect, useCallback } from "react";
import { useI18n } from "@/i18n";
import { supabase } from "@/lib/supabase";
import { Plus, Pencil, Trash2, X, Check, RefreshCw } from "lucide-react";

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

const CATEGORIES = ["hair", "beard", "combo", "kids", "extra"];
const ICONS = ["✂️", "🪒", "🧴", "👦", "🥸", "🧖", "🧇", "⭐", "💈", "💎"];

const empty = (): ServiceItem => ({
  id: "",
  icon: "✂️",
  name: "",
  description: "",
  price: 0,
  duration: 30,
  popular: false,
  category: "hair",
});

export default function AdminServices() {
  const { t } = useI18n();
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("created_at");
    if (error) setError(error.message);
    else setItems(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  const openNew = () => { setEditing(empty()); setIsNew(true); setError(null); };
  const openEdit = (s: ServiceItem) => { setEditing({ ...s }); setIsNew(false); setError(null); };

  const save = async () => {
    if (!editing || !editing.name || !editing.price || !editing.duration) return;
    setSaving(true);
    setError(null);

    const id = editing.id || editing.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const payload = {
      id,
      icon: editing.icon,
      name: editing.name,
      description: editing.description,
      price: editing.price,
      duration: editing.duration,
      popular: editing.popular,
      category: editing.category,
    };

    if (isNew) {
      const { error } = await supabase.from("services").insert(payload);
      if (error) { setError(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from("services").update(payload).eq("id", editing.id);
      if (error) { setError(error.message); setSaving(false); return; }
    }

    setSaving(false);
    setEditing(null);
    fetchServices();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (!error) {
      setItems(prev => prev.filter(s => s.id !== id));
    }
    setDeleteId(null);
  };

  const togglePopular = async (id: string, current: boolean) => {
    await supabase.from("services").update({ popular: !current }).eq("id", id);
    setItems(prev => prev.map(s => s.id === id ? { ...s, popular: !current } : s));
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-[rgba(245,240,232,0.4)] font-heading tracking-wider uppercase text-sm">
        {t("common.loading")}
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-1">
            {t("admin.services")}
          </div>
          <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">
            {t("admin.services")}
          </h1>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchServices} className="btn btn-outline text-xs py-2 px-3">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={openNew} className="btn btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />{t("admin.add")}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-[rgba(139,26,42,0.15)] border border-[rgba(139,26,42,0.4)] rounded text-[#e57373] text-sm">
          {error}
        </div>
      )}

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
                      {t("common.popular")}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[rgba(245,240,232,0.5)] leading-relaxed mb-3">{svc.description}</p>
                <div className="flex items-center gap-4">
                  <span className="font-display text-xl font-bold text-[#c9963a]">${svc.price}</span>
                  <span className="text-xs text-[rgba(245,240,232,0.4)]">{svc.duration} {t("services.min")}</span>
                  <span className="text-xs bg-[rgba(255,255,255,0.05)] px-2 py-0.5 rounded text-[rgba(245,240,232,0.4)] capitalize">{svc.category}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(svc)}
                  className="w-8 h-8 bg-[rgba(201,150,58,0.1)] border border-[rgba(201,150,58,0.2)] rounded flex items-center justify-center text-[#c9963a] hover:bg-[rgba(201,150,58,0.2)] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => togglePopular(svc.id, svc.popular)}
                  title="Toggle Popular"
                  className={"w-8 h-8 border rounded flex items-center justify-center transition-colors text-xs " + (svc.popular ? "bg-[rgba(201,150,58,0.15)] border-[rgba(201,150,58,0.4)] text-[#c9963a]" : "bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-[rgba(245,240,232,0.5)] hover:text-[#c9963a]")}
                >
                  ★
                </button>
                <button
                  onClick={() => setDeleteId(svc.id)}
                  className="w-8 h-8 bg-[rgba(139,26,42,0.1)] border border-[rgba(139,26,42,0.2)] rounded flex items-center justify-center text-[#e57373] hover:bg-[rgba(139,26,42,0.2)] transition-colors"
                >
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
                {isNew ? t("admin.add") : t("admin.edit")}
              </h2>
              <button onClick={() => setEditing(null)} className="text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">

              {error && (
                <div className="p-3 bg-[rgba(139,26,42,0.15)] border border-[rgba(139,26,42,0.4)] rounded text-[#e57373] text-sm">
                  {error}
                </div>
              )}

              {/* Icon picker */}
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(ic => (
                    <button
                      key={ic}
                      onClick={() => setEditing(e => e ? { ...e, icon: ic } : e)}
                      className={"w-10 h-10 text-xl rounded border transition-all " + (editing.icon === ic ? "border-[#c9963a] bg-[rgba(201,150,58,0.15)]" : "border-[rgba(201,150,58,0.15)] bg-[#222] hover:border-[rgba(201,150,58,0.35)]")}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Name *</label>
                <input
                  value={editing.name}
                  onChange={e => setEditing(ed => ed ? { ...ed, name: e.target.value } : ed)}
                  placeholder="Men's Haircut"
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Description</label>
                <textarea
                  value={editing.description}
                  onChange={e => setEditing(ed => ed ? { ...ed, description: e.target.value } : ed)}
                  rows={3}
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none resize-none"
                />
              </div>

              {/* Price + Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Price ($) *</label>
                  <input
                    type="number" min="0"
                    value={editing.price}
                    onChange={e => setEditing(ed => ed ? { ...ed, price: Number(e.target.value) } : ed)}
                    className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Duration (min) *</label>
                  <input
                    type="number" min="5" step="5"
                    value={editing.duration}
                    onChange={e => setEditing(ed => ed ? { ...ed, duration: Number(e.target.value) } : ed)}
                    className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Category</label>
                <select
                  value={editing.category}
                  onChange={e => setEditing(ed => ed ? { ...ed, category: e.target.value } : ed)}
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none capitalize"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Popular toggle */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setEditing(ed => ed ? { ...ed, popular: !ed.popular } : ed)}
                  className={"w-10 h-6 rounded-full transition-colors relative " + (editing.popular ? "bg-[#c9963a]" : "bg-[#333]")}
                >
                  <span className={"absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform " + (editing.popular ? "translate-x-4" : "translate-x-0")} />
                </button>
                <span className="text-sm text-[rgba(245,240,232,0.7)]">{t("common.popular")}</span>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button onClick={() => setEditing(null)} className="btn btn-outline flex-1 justify-center">
                  {t("admin.cancel")}
                </button>
                <button onClick={save} disabled={saving} className="btn btn-primary flex-1 justify-center flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  {saving ? t("common.loading") : t("admin.save")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(139,26,42,0.4)] rounded p-6 max-w-sm w-full text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <h3 className="font-display text-xl font-bold text-[#f5f0e8] mb-2">{t("admin.confirm_delete")}</h3>
            <p className="text-[rgba(245,240,232,0.5)] text-sm mb-6">{t("admin.cannot_undo")}</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn btn-outline flex-1 justify-center">
                {t("admin.cancel")}
              </button>
              <button
                onClick={() => remove(deleteId)}
                className="btn flex-1 justify-center"
                style={{ background: "#8b1a2a", color: "#fff", border: "2px solid #8b1a2a" }}
              >
                {t("admin.delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
