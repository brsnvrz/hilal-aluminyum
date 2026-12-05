import { Trophy, Globe2, TrendingUp } from "lucide-react";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
import mark from "@/assets/brand/hilal-mark.png";

const ACHIEVEMENTS = [
  {
    year: "2024",
    kicker: "2024 İHRACAT BAŞARISI",
    title: "Türkiye'nin İlk 1000 İhracatçısı",
    big: "1000",
    text: "Hilal Alüminyum, 2024 yılında Türkiye'nin ilk 1000 ihracatçı firması arasında yer aldı.",
    icon: Trophy,
    featured: true,
  },
  {
    year: "2022",
    kicker: "2022 İHRACAT BAŞARISI",
    title: "İlk 1000 İhracatçı Arasında",
    big: "1000",
    text: "2022'yi ilk 1000 ihracatçı firma arasında tamamladık.",
    icon: TrendingUp,
    featured: false,
  },
] as const;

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
            5 kıtada 59 ülkeye ihracat yapan Hilal Alüminyum, üst üste yıllarda Türkiye'nin ilk 1000
            ihracatçısı arasında yer aldı.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {ACHIEVEMENTS.map((a, i) => (
          <ScrollReveal key={a.year} delay={i * 90}>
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
                    <a.icon className="h-3.5 w-3.5" />
                    {a.kicker}
                  </span>
                  <span className="font-display text-lg font-black text-[#F5C400]">{a.year}</span>
                </div>

                <div className="mt-8 text-center">
                  <p className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#CBE6D7]">
                    Türkiye'nin İlk
                  </p>
                  <p className="font-display text-7xl sm:text-8xl font-black leading-none text-[#F5C400] drop-shadow-[0_2px_18px_rgba(245,196,0,0.3)]">
                    {a.big}
                  </p>
                  <p className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#CBE6D7]">
                    İhracatçısı
                  </p>
                </div>

                <p className="mt-8 border-t border-white/12 pt-4 text-sm leading-relaxed text-[#CBE6D7]">
                  <span className="font-extrabold text-white">Hilal Alüminyum · </span>
                  {a.text}
                </p>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
