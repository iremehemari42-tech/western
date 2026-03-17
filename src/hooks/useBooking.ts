"use client";

import { useState, useCallback } from "react";
import { addDays, startOfDay, format } from "date-fns";
import { supabase } from "@/lib/supabase";
import { TIME_SLOTS } from "@/data/booking";

export function useBooking() {
  const [loading, setLoading] = useState(false);

  // Получить занятые слоты для барбера на дату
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

  // Проверить занят ли слот с учётом длительности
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

      // Новая запись пересекается с существующей?
      const newEnd = slotMinutes + newDuration;
      if (slotMinutes < bookedEnd && newEnd > bookedStart) {
        return true;
      }
    }
    return false;
  };

  // Получить доступные слоты
  const getAvailableSlots = useCallback(async (
    barberId: string,
    date: string,
    serviceDuration: number
  ): Promise<string[]> => {
    const bookedSlots = await getBookedSlots(barberId, date);

    const dayOfWeek = new Date(date).getDay();
    let openHour = 9, closeHour = 20;
    if (dayOfWeek === 6) { openHour = 8; closeHour = 21; }
    if (dayOfWeek === 0) { closeHour = 18; }

    const now = new Date();
	const todayStr = format(now, "yyyy-MM-dd");
	const isToday = date === todayStr;
	const currentMinutes = now.getHours() * 60 + now.getMinutes() + 5;

	return TIME_SLOTS.filter((slot) => {
	  const [h, m] = slot.split(":").map(Number);
	  const slotMinutes = h * 60 + m;
	  const openMinutes = openHour * 60;
	  const closeMinutes = closeHour * 60 - serviceDuration;

	  if (slotMinutes < openMinutes || slotMinutes > closeMinutes) return false;
	  if (isToday && slotMinutes < currentMinutes) return false;
	  if (barberId !== "any" && isSlotBlocked(slot, bookedSlots, serviceDuration)) return false;
	  return true;
	});
  }, [getBookedSlots]);

  // Создать запись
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
      // Проверка на двойное бронирование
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

  const isDateDisabled = (date: Date): boolean => {
    return date < minDate;
  };

  const formatDateDisplay = (date: Date): string =>
    format(date, "EEE, MMM d, yyyy");

  const formatDateValue = (date: Date): string =>
    format(date, "yyyy-MM-dd");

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