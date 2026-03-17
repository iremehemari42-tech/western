import type { Metadata } from "next";
import HeroSection from "@/components/sections/HeroSection";
import IntroSection from "@/components/sections/IntroSection";
import ServicesPreview from "@/components/sections/ServicesPreview";
import BarbersPreview from "@/components/sections/BarbersPreview";
import GalleryPreview from "@/components/sections/GalleryPreview";
import CTASection from "@/components/sections/CTASection";

export const metadata: Metadata = {
  title: "Western Barber Shop — Premium Grooming in Phnom Penh",
  description:
    "Western Barber Shop: premium men's grooming in Phnom Penh, Cambodia. Classic cuts, beard grooming, hot towel shaves. Book online.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <IntroSection />
      <ServicesPreview />
      <BarbersPreview />
      <GalleryPreview />
      <CTASection />
    </>
  );
}
