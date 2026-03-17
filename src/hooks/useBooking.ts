"use client";

import { useState, useCallback } from "react";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { TIME_SLOTS, type Booking } from "@/data/booking";

// Simulated booking storage (in production, replace with API/database)
const STORAGE_KEY = "wbs_bookings";

function loadBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveBookings(bookings: Booking[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

export function useBooking() {
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings());

  // Get booked time slots for a specific barber + date
  const getBookedSlots = useCallback(
    (barberId: string, date: string): string[] => {
      return bookings
        .filter(
          (b) =>
            b.barberId === barberId &&
            b.date === date &&
            b.status !== "cancelled"
        )
        .map((b) => b.time);
    },
    [bookings]
  );

  // Get available time slots (filter out booked ones)
  const getAvailableSlots = useCallback(
    (barberId: string, date: string, serviceDuration: number): string[] => {
      const booked = getBookedSlots(
        barberId === "any" ? "" : barberId,
        date
      );

      // Filter by opening hours based on day of week
      const dayOfWeek = new Date(date).getDay(); // 0 = Sunday
      let openHour = 9, closeHour = 20;
      if (dayOfWeek === 6) { openHour = 8; closeHour = 21; }
      if (dayOfWeek === 0) { closeHour = 18; }

      return TIME_SLOTS.filter((slot) => {
        const [h, m] = slot.split(":").map(Number);
        const slotMinutes = h * 60 + m;
        const openMinutes = openHour * 60;
        const closeMinutes = closeHour * 60 - serviceDuration;

        if (slotMinutes < openMinutes || slotMinutes > closeMinutes) return false;
        if (barberId !== "any" && booked.includes(slot)) return false;
        return true;
      });
    },
    [getBookedSlots]
  );

  // Create a new booking
  const createBooking = useCallback(
    (data: Omit<Booking, "id" | "createdAt" | "status">): Booking => {
      const booking: Booking = {
        ...data,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        status: "confirmed",
        createdAt: new Date().toISOString(),
      };

      const updated = [...bookings, booking];
      setBookings(updated);
      saveBookings(updated);
      return booking;
    },
    [bookings]
  );

  // Check if a specific slot is available
  const isSlotAvailable = useCallback(
    (barberId: string, date: string, time: string): boolean => {
      if (barberId === "any") return true;
      const booked = getBookedSlots(barberId, date);
      return !booked.includes(time);
    },
    [getBookedSlots]
  );

  // Min bookable date (today)
  const minDate = startOfDay(new Date());
  // Max bookable date (60 days ahead)
  const maxDate = addDays(new Date(), 60);

  const isDateDisabled = (date: Date): boolean => {
    return isBefore(date, minDate);
  };

  const formatDateDisplay = (date: Date): string =>
    format(date, "EEE, MMM d, yyyy");

  const formatDateValue = (date: Date): string =>
    format(date, "yyyy-MM-dd");

  return {
    bookings,
    getAvailableSlots,
    isSlotAvailable,
    createBooking,
    minDate,
    maxDate,
    isDateDisabled,
    formatDateDisplay,
    formatDateValue,
  };
}
