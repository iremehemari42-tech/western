"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useI18n } from "@/i18n";
import { supabase } from "@/lib/supabase";
import { Plus, Pencil, Trash2, X, Check, RefreshCw } from "lucide-react";

interface BarberItem {
  id: string; name: string; role: string; bio: string;
  specialties: string[]; image: string; instagram: string;
  experience: number; available: boolean;
}

const empty = (): BarberItem => ({ id: "", name: "", role: "Barber", bio: "", specialties: [], image: "", instagram: "", experience: 1, available: true });

export default function AdminBarbers() {
  const { t } = useI18n();
  const [barbers, setBarbers] = useState<BarberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<BarberItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newSpec, setNewSpec] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchBarbers = useCallback(async () => {
    const { data } = await supabase.from("barbers").select("*").order("created_at");
    setBarbers((data || []).map(b => ({ ...b, specialties: b.specialties || [] })));
    setLoading(false);
  }, []);

  useEffect(() => { fetchBarbers(); }, [fetchBarbers]);

  const openNew  = () => { setEditing(empty()); setIsNew(true); };
  const openEdit = (b: BarberItem) => { setEditing({...b, specialties: [...(b.specialties || [])]}); setIsNew(false); };

  const save = async () => {
    if (!editing || !editing.name) return;
    setSaving(true);
    const id = editing.id || editing.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

    const payload = {
      id,
      name: editing.name,
      role: editing.role,
      bio: editing.bio,
      specialties: editing.specialties,
      image: editing.image,
      instagram: editing.instagram,
      experience: editing.experience,
      available: editing.available,
    };

    if (isNew) {
      await supabase.from("barbers").insert(payload);
      await supabase.from("barber_schedules").insert([
        { barber_id: id, day_of_week: 0, start_time: "09:00", end_time: "18:00", is_working: false },
        { barber_id: id, day_of_week: 1, start_time: "09:00", end_time: "20:00", is_working: true  },
        { barber_id: id, day_of_week: 2, start_time: "09:00", end_time: "20:00", is_working: true  },
        { barber_id: id, day_of_week: 3, start_time: "09:00", end_time: "20:00", is_working: true  },
        { barber_id: id, day_of_week: 4, start_time: "09:00", end_time: "20:00", is_working: true  },
        { barber_id: id, day_of_week: 5, start_time: "09:00", end_time: "21:00", is_working: true  },
        { barber_id: id, day_of_week: 6, start_time: "09:00", end_time: "18:00", is_working: true  },
      ]);
    } else {
      await supabase.from("barbers").update(payload).eq("id", editing.id);
    }

    setSaving(false);
    setEditing(null);
    setNewSpec("");
    fetchBarbers();
  };

  const remove = async (id: string) => {
    await supabase.from("barbers").delete().eq("id", id);
    setBarbers(prev => prev.filter(b => b.id !== id));
    setDeleteId(null);
  };

  const toggleAvailable = async (id: string, current: boolean) => {
    await supabase.from("barbers").update({ available: !current }).eq("id", id);
    setBarbers(prev => prev.map(b => b.id === id ? {...b, available: !current} : b));
  };

  const addSpec = () => {
    if (!newSpec.trim() || !editing) return;
    setEditing(e => e ? {...e, specialties: [...e.specialties, newSpec.trim()]} : e);
    setNewSpec("");
  };

  const removeSpec = (i: number) => {
    setEditing(e => e ? {...e, specialties: e.specialties.filter((_, idx) => idx !== i)} : e);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-[rgba(245,240,232,0.4)] font-heading tracking-wider uppercase text-sm">{t("common.loading")}</div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-1">{t("admin.barbers")}</div>
          <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">{t("admin.barbers")}</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchBarbers} className="btn btn-outline text-xs py-2 px-3"><RefreshCw className="w-4 h-4" /></button>
          <button onClick={openNew} className="btn btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />{t("admin.add")}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {barbers.map(b => (
          <div key={b.id} className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded overflow-hidden hover:border-[rgba(201,150,58,0.35)] transition-all group flex">
            <div className="relative w-28 shrink-0">
              {b.image ? (
                <Image src={b.image} alt={b.name} fill className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500" sizes="112px" />
              ) : (
                <div className="w-full h-full bg-[#333] flex items-center justify-center text-4xl min-h-[120px]">✂️</div>
              )}
            </div>
            <div className="p-4 flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-heading text-[10px] tracking-widest uppercase text-[#c9963a]">{b.role}</div>
                  <h3 className="font-display text-lg font-bold text-[#f5f0e8]">{b.name}</h3>
                  <div className="text-xs text-[rgba(245,240,232,0.4)] mb-2">{b.experience} {t("barbers.years_exp")}</div>
                </div>
                <button onClick={() => toggleAvailable(b.id, b.available)}
                  className={"text-[9px] font-heading tracking-wider uppercase px-2 py-0.5 rounded border transition-all " + (b.available ? "bg-[rgba(37,211,102,0.1)] text-[#25D366] border-[rgba(37,211,102,0.3)]" : "bg-[rgba(139,26,42,0.1)] text-[#e57373] border-[rgba(139,26,42,0.3)]")}>
                  {b.available ? "Active" : t("admin.day_off")}
                </button>
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {(b.specialties || []).map(s => <span key={s} className="text-[9px] font-heading tracking-wide uppercase bg-[rgba(201,150,58,0.08)] border border-[rgba(201,150,58,0.2)] text-[#c9963a] px-2 py-0.5 rounded-sm">{s}</span>)}
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(b)} className="btn btn-ghost text-xs py-1.5 px-3 flex items-center gap-1"><Pencil className="w-3 h-3" />{t("admin.edit")}</button>
                <button onClick={() => setDeleteId(b.id)} className="text-xs text-[rgba(245,240,232,0.3)] hover:text-[#e57373] transition-colors px-2"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.25)] rounded w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[rgba(201,150,58,0.15)]">
              <h2 className="font-display text-xl font-bold text-[#f5f0e8]">{isNew ? t("admin.add") : t("admin.edit")}</h2>
              <button onClick={() => { setEditing(null); setNewSpec(""); }} className="text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8]"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: "Name *",    field: "name",      placeholder: "James Wright"  },
                { label: "Role",      field: "role",      placeholder: "Master Barber" },
                { label: "Photo URL", field: "image",     placeholder: "https://..."   },
                { label: "Instagram", field: "instagram", placeholder: "username"      },
              ].map(({ label, field, placeholder }) => (
                <div key={field}>
                  <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">{label}</label>
                  <input value={(editing as unknown as Record<string,string>)[field] || ""} onChange={e => setEditing(ed => ed ? {...ed, [field]: e.target.value} : ed)} placeholder={placeholder}
                    className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
                </div>
              ))}
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Experience (years)</label>
                <input type="number" min="1" max="50" value={editing.experience} onChange={e => setEditing(ed => ed ? {...ed, experience: Number(e.target.value)} : ed)}
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Bio</label>
                <textarea value={editing.bio} onChange={e => setEditing(ed => ed ? {...ed, bio: e.target.value} : ed)} rows={3}
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none resize-none" />
              </div>
              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Specialties</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {editing.specialties.map((s, i) => (
                    <span key={i} className="flex items-center gap-1 text-xs bg-[rgba(201,150,58,0.1)] border border-[rgba(201,150,58,0.2)] text-[#c9963a] px-2 py-1 rounded-sm">
                      {s}<button onClick={() => removeSpec(i)} className="hover:text-[#e57373]"><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={newSpec} onChange={e => setNewSpec(e.target.value)} onKeyDown={e => e.key === "Enter" && addSpec()} placeholder="New specialty"
                    className="flex-1 bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-3 py-2 text-[#f5f0e8] text-sm outline-none" />
                  <button onClick={addSpec} className="btn btn-ghost text-xs py-2 px-3">+ {t("admin.add")}</button>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => { setEditing(null); setNewSpec(""); }} className="btn btn-outline flex-1 justify-center">{t("admin.cancel")}</button>
                <button onClick={save} disabled={saving} className="btn btn-primary flex-1 justify-center flex items-center gap-2">
                  <Check className="w-4 h-4" />{saving ? t("common.loading") : t("admin.save")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(139,26,42,0.4)] rounded p-6 max-w-sm w-full text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <h3 className="font-display text-xl font-bold text-[#f5f0e8] mb-2">{t("admin.confirm_delete")}</h3>
            <p className="text-[rgba(245,240,232,0.5)] text-sm mb-6">{t("admin.cannot_undo")}</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn btn-outline flex-1 justify-center">{t("admin.cancel")}</button>
              <button onClick={() => remove(deleteId)} className="btn flex-1 justify-center" style={{background:"#8b1a2a",color:"#fff",border:"2px solid #8b1a2a"}}>{t("admin.delete")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
