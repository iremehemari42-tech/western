"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export interface ShopSettings {
  phone: string;
  whatsapp: string;
  address: string;
  email: string;
  instagram: string;
  hours: {
    monday:    { open: string; close: string; closed: boolean };
    tuesday:   { open: string; close: string; closed: boolean };
    wednesday: { open: string; close: string; closed: boolean };
    thursday:  { open: string; close: string; closed: boolean };
    friday:    { open: string; close: string; closed: boolean };
    saturday:  { open: string; close: string; closed: boolean };
    sunday:    { open: string; close: string; closed: boolean };
  };
}

const DEFAULT: ShopSettings = {
  phone:     "+855 12 345 678",
  whatsapp:  "+85512345678",
  address:   "Street 240, BKK1\nPhnom Penh, Cambodia",
  email:     "hello@westernbarbershop.com",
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

export function useSettings(): { settings: ShopSettings; loading: boolean } {
  const [settings, setSettings] = useState<ShopSettings>(DEFAULT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("settings").select("*");
      if (!data) { setLoading(false); return; }

      const map: Record<string, string> = {};
      data.forEach((row: { key: string; value: string }) => { map[row.key] = row.value; });

      const hours = { ...DEFAULT.hours };
      const days = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"] as const;
      days.forEach(day => {
        const val = map[`hours_${day}`];
        if (val) {
          if (val === "closed") {
            hours[day] = { open: "09:00", close: "18:00", closed: true };
          } else {
            const [open, close] = val.split("-");
            hours[day] = { open, close, closed: false };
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
    fetch();
  }, []);

  return { settings, loading };
}