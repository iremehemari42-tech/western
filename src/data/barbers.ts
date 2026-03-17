// =============================================================
// BARBERS DATA — редактируй здесь данные барберов
// =============================================================

export interface Barber {
  id: string;
  name: string;
  role: string;
  bioKey: string;           // i18n key
  specialties: string[];    // specialty keys for i18n
  image: string;            // path to photo in /public/images/barbers/
  instagram?: string;
  experience: number;       // years
  available: boolean;
}

export const barbers: Barber[] = [
  {
    id: "james-wright",
    name: "James Wright",
    role: "Master Barber & Owner",
    bioKey: "barbers.james.bio",
    specialties: ["Classic Cuts", "Straight Razor Shave", "Fade Mastery"],
    image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&q=80",
    instagram: "jameswright_barber",
    experience: 12,
    available: true,
  },
  {
    id: "david-chen",
    name: "David Chen",
    role: "Senior Barber",
    bioKey: "barbers.david.bio",
    specialties: ["Modern Styles", "Beard Design", "Asian Texture"],
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=80",
    instagram: "davidchen_cuts",
    experience: 7,
    available: true,
  },
  {
    id: "marcus-hall",
    name: "Marcus Hall",
    role: "Barber",
    bioKey: "barbers.marcus.bio",
    specialties: ["Skin Fades", "Hair Tattoos", "Afro Styling"],
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&q=80",
    instagram: "marcushall_barber",
    experience: 5,
    available: true,
  },
  {
    id: "alex-petrov",
    name: "Alex Petrov",
    role: "Barber & Grooming Specialist",
    bioKey: "barbers.alex.bio",
    specialties: ["Vintage Styles", "Mustache Grooming", "Hot Towel Shave"],
    image: "https://images.unsplash.com/photo-1542178243-bc20204b769f?w=600&q=80",
    instagram: "alexpetrov_style",
    experience: 8,
    available: true,
  },
];

// HOW TO ADD A NEW BARBER:
// 1. Add photo to /public/images/barbers/
// 2. Add a new object to the array above
// 3. Add bioKey translation to all 4 locale files
