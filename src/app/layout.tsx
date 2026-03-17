import type { Metadata } from "next";
import "@/styles/globals.css";
import { I18nProvider } from "@/i18n";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/ui/WhatsAppFloat";

export const metadata: Metadata = {
  title: {
    default: "Western Barber Shop — Premium Grooming in Phnom Penh",
    template: "%s | Western Barber Shop",
  },
  description:
    "Premium men's barbershop in Phnom Penh, Cambodia. Classic cuts, beard grooming, hot towel shaves and more. Book your appointment online.",
  keywords: [
    "barber shop Phnom Penh",
    "men haircut Cambodia",
    "beard grooming Phnom Penh",
    "Western Barber Shop",
    "barbershop BKK1",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://westernbarbershop.com",
    siteName: "Western Barber Shop",
    title: "Western Barber Shop — Premium Grooming in Phnom Penh",
    description: "Premium men's barbershop in the heart of Phnom Penh, Cambodia.",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Western Barber Shop",
    description: "Premium men's grooming in Phnom Penh.",
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <I18nProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <WhatsAppFloat />
        </I18nProvider>
      </body>
    </html>
  );
}
