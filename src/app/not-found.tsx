import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-7xl mb-6">✂️</div>
        <div
          className="font-display text-[8rem] font-black leading-none mb-4"
          style={{
            background: "linear-gradient(135deg, #c9963a, #9a7228)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          404
        </div>
        <h1 className="font-heading text-2xl tracking-wider uppercase text-[#f5f0e8] mb-4">
          Page Not Found
        </h1>
        <p className="text-[rgba(245,240,232,0.55)] mb-8 max-w-sm mx-auto">
          Looks like this page got a bad trim. Let&apos;s get you back on track.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link href="/booking" className="btn btn-ghost">
            Book a Cut
          </Link>
        </div>
      </div>
    </div>
  );
}
