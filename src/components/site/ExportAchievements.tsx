import { Trophy, Globe2, TrendingUp, CheckCircle2 } from "lucide-react";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
import mark from "@/assets/brand/hilal-mark.png";

export function ExportAchievements() {
  return (
    <section className="container-x py-14 border-t border-[#DCE7E0]">
      <ScrollReveal>
        <div className="max-w-2xl">
          <p className="eyebrow flex items-center gap-1.5">
            <Globe2 className="h-3.5 w-3.5" /> İhracat Başarılarımız
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
            İhracatta Güçlü Yıllar
          </h2>
          <p className="text-sm text-[#4C6256] mt-1">
            5 kıtada 59 ülkeye ihracat yapan Hilal Alüminyum, Türkiye'nin ilk 1000 ihracatçısı
            arasında yer almaya devam ediyor.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {/* 2024 — koyu yeşil, ortalı, büyük rakam */}
        <ScrollReveal>
          <div className="relative h-full overflow-hidden rounded-[28px] bg-forest-gradient text-white shadow-[0_24px_60px_-20px_rgba(0,56,30,0.58)] border border-[#0E7D4A]/45 p-7 sm:p-9">
            <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-30" />
            <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#F5C400]/16 blur-3xl" />
            <img
              src={mark}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 -right-6 h-40 w-40 object-contain opacity-10"
            />
            <div className="relative z-10 flex h-full flex-col">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F5C400] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#00381E] shadow-gold">
                  <Trophy className="h-3.5 w-3.5" />
                  2024 İhracat Başarısı
                </span>
                <span className="font-display text-lg font-black text-[#F5C400]">2024</span>
              </div>
              <div className="mt-8 text-center">
                <p className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#CBE6D7]">
                  Türkiye'nin İlk
                </p>
                <p className="font-display text-7xl sm:text-8xl font-black leading-none text-[#F5C400] drop-shadow-[0_2px_18px_rgba(245,196,0,0.3)]">
                  1000
                </p>
                <p className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#CBE6D7]">
                  İhracatçısı
                </p>
              </div>
              <p className="mt-8 border-t border-white/12 pt-4 text-sm leading-relaxed text-[#CBE6D7]">
                <span className="font-extrabold text-white">Hilal Alüminyum · </span>
                2024 yılında Türkiye'nin ilk 1000 ihracatçı firması arasında yer aldı.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* 2022 — açık zemin, altın çerçeve, sola yaslı */}
        <ScrollReveal delay={90}>
          <div className="hilal-card-gold relative h-full overflow-hidden p-7 sm:p-9">
            <span className="pointer-events-none absolute -right-4 -top-8 select-none font-display text-[150px] font-black leading-none text-[#F5C400]/15">
              2022
            </span>
            <img
              src={mark}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 -left-6 h-36 w-36 object-contain opacity-[0.06]"
            />
            <div className="relative z-10 flex h-full flex-col">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#005A32] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#F5C400]">
                <TrendingUp className="h-3.5 w-3.5" />
                2022 İhracat Başarısı
              </span>

              <div className="mt-8 flex items-center gap-5">
                <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-gold-gradient text-[#00381E] shadow-gold">
                  <Trophy className="h-10 w-10" />
                </span>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-black leading-tight text-[#0D2218]">
                    İlk 1000 ihracatçı
                    <br />
                    <span className="text-[#005A32]">firma arasında</span>
                  </p>
                </div>
              </div>

              <ul className="mt-6 space-y-2 text-sm text-[#4C6256]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C28E00]" />
                  2022'yi ilk 1000 ihracatçı firma arasında tamamladık.
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C28E00]" />
                  5 kıtada 59 ülkeye alüminyum profil ihracatı.
                </li>
              </ul>

              <p className="mt-auto pt-6 text-xs font-extrabold uppercase tracking-wider text-[#005A32]">
                Hilal Alüminyum · 2022
              </p>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
