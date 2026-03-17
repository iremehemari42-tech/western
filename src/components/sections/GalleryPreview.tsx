"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/i18n";

const GALLERY_IMAGES = [
  { src: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=80", label: "Classic Cut" },
  { src: "https://images.unsplash.com/photo-1521119989659-a83eee488004?w=600&q=80", label: "Fade" },
  { src: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=600&q=80", label: "Beard Trim" },
  { src: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=600&q=80", label: "Undercut" },
  { src: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=600&q=80", label: "Pompadour" },
  { src: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&q=80", label: "Shave" },
];

export default function GalleryPreview() {
  const { t } = useI18n();

  return (
    <section className="section-pad bg-[#111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="badge justify-center">{t("gallery.badge")}</div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#f5f0e8] mb-4">
            {t("gallery.title")}
          </h2>
          <p className="text-[rgba(245,240,232,0.6)] text-lg">{t("gallery.subtitle")}</p>
        </div>

        {/* Mosaic Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-10">
          {GALLERY_IMAGES.map((img, i) => (
            <div
              key={i}
              className={`relative group overflow-hidden rounded bg-[#222] border border-[rgba(201,150,58,0.1)] hover:border-[rgba(201,150,58,0.4)] transition-all duration-300 ${
                i === 0 ? "md:row-span-2" : ""
              }`}
              style={{ aspectRatio: i === 0 ? "auto" : "1 / 1", minHeight: i === 0 ? "400px" : "200px" }}
            >
              <Image
                src={img.src}
                alt={img.label}
                fill
                className="object-cover grayscale-[30%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                sizes="(max-width: 768px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.7)] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="font-heading text-xs tracking-widest uppercase text-[#c9963a]">
                  {img.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/gallery" className="btn btn-ghost inline-flex items-center gap-2">
            {t("gallery.badge")}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
