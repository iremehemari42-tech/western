// =============================================================
// BOOKING CONFIG — расписание и настройки бронирования
// =============================================================

export const SHOP_CONFIG = {
  name: "Western Barber Shop",
  phone: "+855 12 345 678",
  whatsapp: "+85512345678",
  address: "Street 240, BKK1, Phnom Penh, Cambodia",
  email: "hello@westernbarbershop.com",
  instagram: "westernbarbershop_pp",
  google_maps_url: "https://maps.google.com/?q=Phnom+Penh+Cambodia",
  google_maps_embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125326.4454!2d104.778!3d11.562!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310951d554b2e011%3A0x6dbf8f0d8e6f7e00!2sPhnom+Penh%2C+Cambodia!5e0!3m2!1sen!2s!4v1700000000000",
  timezone: "Asia/Phnom_Penh",
  
  // Opening hours
  hours: {
    monday:    { open: "09:00", close: "20:00", closed: false },
    tuesday:   { open: "09:00", close: "20:00", closed: false },
    wednesday: { open: "09:00", close: "20:00", closed: false },
    thursday:  { open: "09:00", close: "20:00", closed: false },
    friday:    { open: "09:00", close: "21:00", closed: false },
    saturday:  { open: "08:00", close: "21:00", closed: false },
    sunday:    { open: "09:00", close: "18:00", closed: false },
  },

  // Booking slot interval in minutes
  slotInterval: 30,

  // Google Calendar ID (set in .env.local)
  googleCalendarId: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID || "",
};

// All possible time slots for the day
export const TIME_SLOTS = [
  "08:00", "08:30",
  "09:00", "09:30",
  "10:00", "10:30",
  "11:00", "11:30",
  "12:00", "12:30",
  "13:00", "13:30",
  "14:00", "14:30",
  "15:00", "15:30",
  "16:00", "16:30",
  "17:00", "17:30",
  "18:00", "18:30",
  "19:00", "19:30",
  "20:00",
];

export interface Booking {
  id: string;
  serviceId: string;
  barberId: string;
  date: string;       // YYYY-MM-DD
  time: string;       // HH:MM
  clientName: string;
  clientPhone: string;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
}
