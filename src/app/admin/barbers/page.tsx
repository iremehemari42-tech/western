"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, X, Check, Instagram } from "lucide-react";

interface BarberItem {
  id: string;
  name: string;
  role: string;
  bio: string;
  specialties: string[];
  image: string;
  instagram: string;
  experience: number;
  available: boolean;
}

const INITIAL_BARBERS: BarberItem[] = [
  { id: "james-wright", name: "James Wright", role: "Master Barber & Owner", bio: "James founded Western Barber Shop with one mission: bring old-school craft to a new world.", specialties: ["Classic Cuts","Straight Razor Shave","Fade Mastery"], image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&q=80", instagram: "jameswright_barber", experience: 12, available: true },
  { id: "david-chen",   name: "David Chen",   role: "Senior Barber",        bio: "David brings a unique blend of Eastern and Western styling techniques.", specialties: ["Modern Styles","Beard Design","Asian Texture"],    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=80", instagram: "davidchen_cuts",      experience: 7,  available: true },
  { id: "marcus-hall",  name: "Marcus Hall",  role: "Barber",               bio: "Marcus is the go-to artist for skin fades and creative hair designs.", specialties: ["Skin Fades","Hair Tattoos","Afro Styling"],        image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&q=80", instagram: "marcushall_barber",   experience: 5,  available: true },
  { id: "alex-petrov",  name: "Alex Petrov",  role: "Grooming Specialist",  bio: "Alex is our vintage grooming specialist. From 1920s pompadours to modern quiffs.", specialties: ["Vintage Styles","Mustache Grooming","Hot Towel"], image: "https://images.unsplash.com/photo-1542178243-bc20204b769f?w=600&q=80", instagram: "alexpetrov_style",   experience: 8,  available: true },
];

const empty = (): BarberItem => ({
  id: "", name: "", role: "Barber", bio: "", specialties: [], image: "", instagram: "", experience: 1, available: true,
});

export default function AdminBarbers() {
  const [barbers, setBarbers] = useState<BarberItem[]>(INITIAL_BARBERS);
  const [editing, setEditing] = useState<BarberItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newSpec, setNewSpec] = useState("");

  const openNew  = () => { setEditing(empty()); setIsNew(true); };
  const openEdit = (b: BarberItem) => { setEditing({...b, specialties: [...b.specialties]}); setIsNew(false); };

  const save = () => {
    if (!editing || !editing.name) return;
    const id = editing.id || editing.name.toLowerCase().replace(/\s+/g, "-");
    if (isNew) setBarbers(prev => [...prev, {...editing, id}]);
    else setBarbers(prev => prev.map(b => b.id === editing.id ? editing : b));
    setEditing(null); setNewSpec("");
  };

  const remove = (id: string) => { setBarbers(prev => prev.filter(b => b.id !== id)); setDeleteId(null); };

  const addSpec = () => {
    if (!newSpec.trim() || !editing) return;
    setEditing(e => e ? {...e, specialties: [...e.specialties, newSpec.trim()]} : e);
    setNewSpec("");
  };

  const removeSpec = (i: number) => {
    setEditing(e => e ? {...e, specialties: e.specialties.filter((_, idx) => idx !== i)} : e);
  };

  const toggleAvailable = (id: string) => {
    setBarbers(prev => prev.map(b => b.id === id ? {...b, available: !b.available} : b));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-heading text-xs tracking-[0.2em] uppercase text-[#c9963a] mb-1">Управление</div>
          <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">Мастера</h1>
        </div>
        <button onClick={openNew} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Добавить мастера
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {barbers.map(b => (
          <div key={b.id} className="bg-[#222] border border-[rgba(201,150,58,0.15)] rounded overflow-hidden hover:border-[rgba(201,150,58,0.35)] transition-all group flex">
            {/* Photo */}
            <div className="relative w-28 shrink-0">
              {b.image ? (
                <Image src={b.image} alt={b.name} fill className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500" sizes="112px" />
              ) : (
                <div className="w-full h-full bg-[#333] flex items-center justify-center text-4xl">✂️</div>
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[rgba(34,34,34,0.5)]" />
            </div>

            {/* Info */}
            <div className="p-4 flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-heading text-[10px] tracking-widest uppercase text-[#c9963a]">{b.role}</div>
                  <h3 className="font-display text-lg font-bold text-[#f5f0e8]">{b.name}</h3>
                  <div className="text-xs text-[rgba(245,240,232,0.4)] mb-2">{b.experience} лет опыта</div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => toggleAvailable(b.id)}
                    className={`text-[9px] font-heading tracking-wider uppercase px-2 py-0.5 rounded border transition-all ${b.available ? "bg-[rgba(37,211,102,0.1)] text-[#25D366] border-[rgba(37,211,102,0.3)]" : "bg-[rgba(139,26,42,0.1)] text-[#e57373] border-[rgba(139,26,42,0.3)]"}`}>
                    {b.available ? "Активен" : "Выходной"}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {b.specialties.map(s => (
                  <span key={s} className="text-[9px] font-heading tracking-wide uppercase bg-[rgba(201,150,58,0.08)] border border-[rgba(201,150,58,0.2)] text-[#c9963a] px-2 py-0.5 rounded-sm">{s}</span>
                ))}
              </div>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(b)} className="btn btn-ghost text-xs py-1.5 px-3 flex items-center gap-1">
                  <Pencil className="w-3 h-3" /> Изменить
                </button>
                <button onClick={() => setDeleteId(b.id)} className="text-xs text-[rgba(245,240,232,0.3)] hover:text-[#e57373] transition-colors px-2">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[rgba(201,150,58,0.25)] rounded w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[rgba(201,150,58,0.15)]">
              <h2 className="font-display text-xl font-bold text-[#f5f0e8]">{isNew ? "Новый мастер" : "Редактировать"}</h2>
              <button onClick={() => { setEditing(null); setNewSpec(""); }} className="text-[rgba(245,240,232,0.4)] hover:text-[#f5f0e8]"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: "Имя *",          field: "name",       placeholder: "James Wright"   },
                { label: "Должность",      field: "role",       placeholder: "Master Barber"  },
                { label: "URL фото",       field: "image",      placeholder: "https://..."    },
                { label: "Instagram",      field: "instagram",  placeholder: "username"       },
              ].map(({ label, field, placeholder }) => (
                <div key={field}>
                  <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">{label}</label>
                  <input value={(editing as unknown as Record<string,string>)[field] || ""} onChange={e => setEditing(ed => ed ? {...ed, [field]: e.target.value} : ed)}
                    placeholder={placeholder}
                    className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
                </div>
              ))}

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Опыт (лет)</label>
                <input type="number" min="1" max="50" value={editing.experience} onChange={e => setEditing(ed => ed ? {...ed, experience: Number(e.target.value)} : ed)}
                  className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none" />
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Биография</label>
                <textarea value={editing.bio} onChange={e => setEditing(ed => ed ? {...ed, bio: e.target.value} : ed)}
                  rows={3} className="w-full bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none resize-none" />
              </div>

              <div>
                <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">Специализации</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {editing.specialties.map((s, i) => (
                    <span key={i} className="flex items-center gap-1 text-xs bg-[rgba(201,150,58,0.1)] border border-[rgba(201,150,58,0.2)] text-[#c9963a] px-2 py-1 rounded-sm">
                      {s}
                      <button onClick={() => removeSpec(i)} className="hover:text-[#e57373]"><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={newSpec} onChange={e => setNewSpec(e.target.value)} onKeyDown={e => e.key === "Enter" && addSpec()}
                    placeholder="Новая специализация" className="flex-1 bg-[#222] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-3 py-2 text-[#f5f0e8] text-sm outline-none" />
                  <button onClick={addSpec} className="btn btn-ghost text-xs py-2 px-3">+ Добавить</button>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => { setEditing(null); setNewSpec(""); }} className="btn btn-outline flex-1 justify-center">Отмена</button>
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
            <h3 className="font-display text-xl font-bold text-[#f5f0e8] mb-2">Удалить мастера?</h3>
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
