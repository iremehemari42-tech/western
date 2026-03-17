"use client";

import { useState, useCallback } from "react";
import { addDays, startOfDay, format } from "date-fns";
import { supabase } from "@/lib/supabase";
import { TIME_SLOTS } from "@/data/booking";

export function useBooking() {
  const [loading, setLoading] = useState(false);

  const getBookedSlots = useCallback(async (
    barberId: string,
    date: string
  ): Promise<{ time: string; duration: number }[]> => {
    if (barberId === "any") return [];
    const { data } = await supabase
      .from("bookings")
      .select("time, duration")
      .eq("barber_id", barberId)
      .eq("date", date)
      .neq("status", "cancelled");
    return data || [];
  }, []);

  const isSlotBlocked = (
    slotTime: string,
    bookedSlots: { time: string; duration: number }[],
    newDuration: number
  ): boolean => {
    const [sh, sm] = slotTime.split(":").map(Number);
    const slotMinutes = sh * 60 + sm;
    for (const booked of bookedSlots) {
      const [bh, bm] = booked.time.split(":").map(Number);
      const bookedStart = bh * 60 + bm;
      const bookedEnd = bookedStart + booked.duration;
      const newEnd = slotMinutes + newDuration;
      if (slotMinutes < bookedEnd && newEnd > bookedStart) return true;
    }
    return false;
  };

  const getAvailableSlots = useCallback(async (
    barberId: string,
    date: string,
    serviceDuration: number
  ): Promise<string[]> => {
    const bookedSlots = await getBookedSlots(barberId, date);

    // Определяем рабочие часы
    let openMinutes = 9 * 60;
    let closeMinutes = 20 * 60;

    if (barberId !== "any") {
      const dayOfWeek = new Date(date).getDay();
      const { data: schedule } = await supabase
        .from("barber_schedules")
        .select("*")
        .eq("barber_id", barberId)
        .eq("day_of_week", dayOfWeek)
        .single();

      if (schedule) {
        if (!schedule.is_working) return [];
        const startStr = schedule.start_time.slice(0, 5);
        const endStr = schedule.end_time.slice(0, 5);
        const [sh, sm] = startStr.split(":").map(Number);
        const [eh, em] = endStr.split(":").map(Number);
        openMinutes = sh * 60 + sm;
        closeMinutes = eh * 60 + em;
      }
    } else {
      const dayOfWeek = new Date(date).getDay();
      if (dayOfWeek === 6) { openMinutes = 8 * 60; closeMinutes = 21 * 60; }
      if (dayOfWeek === 0) { openMinutes = 9 * 60; closeMinutes = 18 * 60; }
    }

    // Блокировки мастера
    const { data: blockData } = await supabase
      .from("barber_blocks")
      .select("start_time, end_time")
      .eq("barber_id", barberId)
      .eq("date", date);
    const blocks = blockData || [];

    // Текущее время + 5 минут (для сегодня)
    const now = new Date();
    const todayStr = format(now, "yyyy-MM-dd");
    const isToday = date === todayStr;
    const nowMinutes = now.getHours() * 60 + now.getMinutes() + 5;

    return TIME_SLOTS.filter((slot) => {
      const [h, m] = slot.split(":").map(Number);
      const slotStart = h * 60 + m;
      const slotEnd = slotStart + serviceDuration;

      // Вне рабочих часов
      if (slotStart < openMinutes) return false;
      if (slotEnd > closeMinutes) return false;

      // Уже прошедшее время сегодня
      if (isToday && slotStart < nowMinutes) return false;

      // Занятые записи
      if (barberId !== "any" && isSlotBlocked(slot, bookedSlots, serviceDuration)) return false;

      // Блокировки
      for (const block of blocks) {
        const [bsh, bsm] = block.start_time.slice(0, 5).split(":").map(Number);
        const [beh, bem] = block.end_time.slice(0, 5).split(":").map(Number);
        const blockStart = bsh * 60 + bsm;
        const blockEnd = beh * 60 + bem;
        if (slotStart < blockEnd && slotEnd > blockStart) return false;
      }

      return true;
    });
  }, [getBookedSlots]);

  const createBooking = useCallback(async (data: {
    serviceId: string;
    serviceName: string;
    barberId: string;
    barberName: string;
    date: string;
    time: string;
    duration: number;
    clientName: string;
    clientPhone: string;
  }) => {
    setLoading(true);
    try {
      const bookedSlots = await getBookedSlots(data.barberId, data.date);
      if (isSlotBlocked(data.time, bookedSlots, data.duration)) {
        throw new Error("slot_taken");
      }
      const { data: booking, error } = await supabase
        .from("bookings")
        .insert({
          service_id: data.serviceId,
          service_name: data.serviceName,
          barber_id: data.barberId,
          barber_name: data.barberName,
          client_name: data.clientName,
          client_phone: data.clientPhone,
          date: data.date,
          time: data.time,
          duration: data.duration,
          status: "confirmed",
        })
        .select()
        .single();
      if (error) throw error;
      return booking;
    } finally {
      setLoading(false);
    }
  }, [getBookedSlots]);

  const minDate = startOfDay(new Date());
  const maxDate = addDays(new Date(), 60);
  const isDateDisabled = (date: Date): boolean => date < minDate;
  const formatDateDisplay = (date: Date): string => format(date, "EEE, MMM d, yyyy");
  const formatDateValue = (date: Date): string => format(date, "yyyy-MM-dd");

  return {
    loading,
    getAvailableSlots,
    createBooking,
    minDate,
    maxDate,
    isDateDisabled,
    formatDateDisplay,
    formatDateValue,
  };
}
