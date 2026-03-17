// =============================================================
// SERVICES DATA — редактируй здесь цены, описания и длительность
// =============================================================

export interface Service {
  id: string;
  slug: string;
  icon: string;           // emoji or icon name
  nameKey: string;        // i18n translation key
  descriptionKey: string;
  price: number;          // USD
  duration: number;       // minutes
  popular?: boolean;
  category: "hair" | "beard" | "combo" | "kids" | "extra";
}

export const services: Service[] = [
  {
    id: "mens-haircut",
    slug: "mens-haircut",
    icon: "✂️",
    nameKey: "services.mens_haircut.name",
    descriptionKey: "services.mens_haircut.description",
    price: 8,
    duration: 30,
    popular: true,
    category: "hair",
  },
  {
    id: "haircut-beard",
    slug: "haircut-beard",
    icon: "🪒",
    nameKey: "services.haircut_beard.name",
    descriptionKey: "services.haircut_beard.description",
    price: 14,
    duration: 50,
    popular: true,
    category: "combo",
  },
  {
    id: "kids-haircut",
    slug: "kids-haircut",
    icon: "👦",
    nameKey: "services.kids_haircut.name",
    descriptionKey: "services.kids_haircut.description",
    price: 6,
    duration: 25,
    popular: false,
    category: "kids",
  },
  {
    id: "wash-styling",
    slug: "wash-styling",
    icon: "💈",
    nameKey: "services.wash_styling.name",
    descriptionKey: "services.wash_styling.description",
    price: 10,
    duration: 40,
    popular: false,
    category: "hair",
  },
  {
    id: "mustache-grooming",
    slug: "mustache-grooming",
    icon: "🥸",
    nameKey: "services.mustache_grooming.name",
    descriptionKey: "services.mustache_grooming.description",
    price: 5,
    duration: 20,
    popular: false,
    category: "beard",
  },
];

// HOW TO ADD A NEW SERVICE:
// 1. Add a new object to the array above
// 2. Add translation keys to all 4 locale files in src/i18n/locales/
// 3. That's it — the service appears automatically on the website
