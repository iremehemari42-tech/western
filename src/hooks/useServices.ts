"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export interface ServiceData {
  id: string;
  icon: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  popular: boolean;
  category: string;
}

export function useServices() {
  const [services, setServices] = useState<ServiceData[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    supabase.from("services").select("*").order("created_at")
      .then(({ data }) => {
        setServices(data || []);
        setLoading(false);
      });
  }, []);
  return { services, loading };
}
