"use client";

import { useI18n } from "@/i18n";

export default function IntroSection() {
  const { t } = useI18n();

  return (
    <section className="section-pad bg-[#1a1a1a] relative overflow-hidden">
      {/* Decorative quote marks */}
      <div
        className="absolute top-8 left-8 font-display text-[8rem] font-black leading-none pointer-events-none select-none"
        style={{ color: "rgba(201,150,58,0.06)" }}
        aria-hidden="true"
      >
        "
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left — text */}
          <div>
            <div className="badge mb-2">{t("intro.badge")}</div>
            <h2
              className="font-display text-4xl sm:text-5xl font-black text-[#f5f0e8] mb-6 leading-tight whitespace-pre-line"
            >
              {t("intro.title")}
            </h2>
            <div className="w-12 h-[2px] mb-6" style={{ background: "linear-gradient(90deg,#c9963a,#9a7228)" }} />
            <p className="text-[rgba(245,240,232,0.65)] text-lg leading-relaxed max-w-lg">
              {t("intro.body")}
            </p>
          </div>

          {/* Right — decorative vintage element */}
          <div className="relative hidden lg:flex items-center justify-center">
            {/* Circular ornament */}
            <div
              className="w-72 h-72 rounded-full flex items-center justify-center relative"
              style={{
                border: "1px solid rgba(201,150,58,0.2)",
              }}
            >
              <div
                className="w-60 h-60 rounded-full flex items-center justify-center"
                style={{
                  border: "1px dashed rgba(201,150,58,0.15)",
                }}
              >
                <div
                  className="text-center p-8"
                >
                  {/* Barber pole icon */}
                  <div className="text-6xl mb-3">💈</div>
                  <div className="font-heading text-xs tracking-[0.25em] uppercase text-[#c9963a] mb-1">Est. 2018</div>
                  <div className="font-display text-xl font-bold text-[#f5f0e8] leading-tight">
                    Western<br />Barber Shop
                  </div>
                  <div className="font-heading text-[10px] tracking-[0.2em] uppercase text-[rgba(245,240,232,0.4)] mt-2">
                    Phnom Penh, Cambodia
                  </div>
                </div>
              </div>

              {/* Corner ornaments */}
              {[0, 90, 180, 270].map((deg) => (
                <div
                  key={deg}
                  className="absolute w-3 h-3 bg-[#c9963a] rounded-full"
                  style={{
                    transform: `rotate(${deg}deg) translateX(144px)`,
                    transformOrigin: "center center",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-8 mt-16 pt-10 border-t border-[rgba(201,150,58,0.15)]">
          {[
            { num: t("intro.stat1_num"), label: t("intro.stat1_label") },
            { num: t("intro.stat2_num"), label: t("intro.stat2_label") },
            { num: t("intro.stat3_num"), label: t("intro.stat3_label") },
          ].map(({ num, label }) => (
            <div key={label} className="text-center">
              <div className="font-display text-4xl sm:text-5xl font-bold text-[#c9963a] mb-2">
                {num}
              </div>
              <div className="font-heading text-xs tracking-[0.15em] uppercase text-[rgba(245,240,232,0.5)]">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
