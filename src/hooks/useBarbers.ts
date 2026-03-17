"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export interface BarberData {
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

export function useBarbers() {
  const [barbers, setBarbers] = useState<BarberData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("barbers").select("*").order("created_at")
      .then(({ data }) => {
        setBarbers((data || []).map(b => ({ ...b, specialties: b.specialties || [] })));
        setLoading(false);
      });
  }, []);

  return { barbers, loading };
}
