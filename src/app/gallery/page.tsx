"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useI18n } from "@/i18n";

type FilterKey = "all" | "cuts" | "beards" | "styles";

interface GalleryItem {
  src: string;
  alt: string;
  category: Exclude<FilterKey, "all">;
}

const GALLERY: GalleryItem[] = [
  { src: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&q=80", alt: "Classic Taper Cut", category: "cuts" },
  { src: "https://images.unsplash.com/photo-1521119989659-a83eee488004?w=800&q=80", alt: "Low Skin Fade", category: "cuts" },
  { src: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800&q=80", alt: "Beard Shape Up", category: "beards" },
  { src: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=800&q=80", alt: "Textured Undercut", category: "cuts" },
  { src: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=800&q=80", alt: "Modern Pompadour", category: "styles" },
  { src: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&q=80", alt: "Hot Towel Shave", category: "styles" },
  { src: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&q=80", alt: "Full Beard Trim", category: "beards" },
  { src: "https://images.unsplash.com/photo-1542178243-bc20204b769f?w=800&q=80", alt: "Ivy League Cut", category: "cuts" },
  { src: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&q=80", alt: "Vintage Slick Back", category: "styles" },
  { src: "https://images.unsplash.com/photo-1559599101-f09722fb4948?w=800&q=80", alt: "Mid Fade + Part", category: "cuts" },
  { src: "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=800&q=80", alt: "Stubble Trim", category: "beards" },
  { src: "https://images.unsplash.com/photo-1580518324671-c2f0833a3af3?w=800&q=80", alt: "Quiff Style", category: "styles" },
];

export default function GalleryPage() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const filters: { key: FilterKey; label: string }[] = [
    { key: "all",    label: t("gallery.filter_all")   },
    { key: "cuts",   label: t("gallery.filter_cuts")  },
    { key: "beards", label: t("gallery.filter_beards") },
    { key: "styles", label: t("gallery.filter_styles") },
  ];

  const visible = filter === "all" ? GALLERY : GALLERY.filter((g) => g.category === filter);

  return (
    <div className="min-h-screen bg-[#1a1a1a] pt-28">
      {/* Header */}
      <div className="relative bg-[#111] border-b border-[rgba(201,150,58,0.15)] py-20 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 barber-stripe" />
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(201,150,58,0.07) 0%, transparent 70%)"
        }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="badge justify-center">{t("gallery.badge")}</div>
          <h1 className="font-display text-5xl sm:text-7xl font-black text-[#f5f0e8] mb-4">
            {t("gallery.title")}
          </h1>
          <p className="text-[rgba(245,240,232,0.6)] text-lg">{t("gallery.subtitle")}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        {/* Filters */}
        <div className="flex flex-wrap gap-2 justify-center mb-12">
          {filters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`btn text-xs py-2 px-6 transition-all ${
                filter === key ? "btn-primary" : "btn-ghost"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Masonry-style Grid */}
        <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
          {visible.map((item, i) => (
            <div
              key={`${item.src}-${i}`}
              className="break-inside-avoid group relative overflow-hidden rounded cursor-pointer border border-[rgba(201,150,58,0.1)] hover:border-[rgba(201,150,58,0.5)] transition-all duration-300"
              onClick={() => setLightbox(item)}
              style={{ animationDelay: `${(i % 8) * 0.05}s` }}
            >
              <div className="relative" style={{ paddingBottom: i % 3 === 0 ? "130%" : "75%" }}>
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  className="object-cover grayscale-[20%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.8)] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <div>
                  <span className="font-heading text-xs tracking-wider uppercase text-[#c9963a]">
                    {item.alt}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-[rgba(0,0,0,0.95)] flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-6 right-6 w-10 h-10 bg-[rgba(255,255,255,0.1)] rounded-full flex items-center justify-center text-white hover:bg-[#c9963a] transition-colors"
            onClick={() => setLightbox(null)}
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="relative max-w-3xl w-full"
            onClick={(e) => e.stopPropagation()}
            style={{ maxHeight: "85vh" }}
          >
            <div className="relative" style={{ paddingBottom: "66%" }}>
              <Image
                src={lightbox.src.replace("w=800", "w=1200")}
                alt={lightbox.alt}
                fill
                className="object-contain rounded"
                sizes="90vw"
              />
            </div>
            <div className="mt-3 text-center">
              <span className="font-heading text-sm tracking-widest uppercase text-[#c9963a]">
                {lightbox.alt}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
