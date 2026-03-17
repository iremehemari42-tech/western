// ─────────────────────────────────────────────────────────────
// Shared TypeScript types for Western Barber Shop
// ─────────────────────────────────────────────────────────────

export interface Service {
  id: string;
  slug: string;
  icon: string;
  nameKey: string;
  descriptionKey: string;
  price: number;
  duration: number;
  popular?: boolean;
  category: "hair" | "beard" | "combo" | "kids" | "extra";
}

export interface Barber {
  id: string;
  name: string;
  role: string;
  bioKey: string;
  specialties: string[];
  image: string;
  instagram?: string;
  experience: number;
  available: boolean;
}

export interface Booking {
  id: string;
  serviceId: string;
  barberId: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export type Locale = "en" | "ru" | "km" | "zh";
