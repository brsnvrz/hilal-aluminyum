import { useState } from "react";
import { Leaf, Download, X, CalendarDays } from "lucide-react";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
import cbam from "@/assets/cbam-afis.jpg";

const TIMELINE = [
  { y: "2023-2025", t: "Geçiş dönemi", d: "Sadece raporlama" },
  { y: "1 Ocak 2026", t: "Tam uygulama", d: "Yetkili beyan sahibi zorunluluğu" },
  { y: "2027", t: "Sertifika dönemi", d: "2026 emisyonları için CBAM sertifikası" },
];

export function CbamSection() {
  const [open, setOpen] = useState(false);

  return (
    <section className="bg-white py-14 border-y border-[#DCE7E0]">
      <div className="container-x grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <ScrollReveal direction="up">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="hilal-card group block w-full max-w-sm mx-auto overflow-hidden p-2.5"
            aria-label="CBAM afişini büyüt"
          >
            <img
              src={cbam}
              alt="Hilal Alüminyum CBAM — Sınırda Karbon Düzenleme Mekanizması"
              loading="lazy"
              className="w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </button>
        </ScrollReveal>

        <ScrollReveal delay={80}>
          <p className="eyebrow flex items-center gap-1.5">
            <Leaf className="h-3.5 w-3.5" /> Avrupa Birliği · CBAM
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
            Alüminyum ihracatında yeni dönem başladı
          </h2>
          <p className="mt-2 text-sm text-[#4C6256] leading-relaxed max-w-xl">
            CBAM (Sınırda Karbon Düzenleme Mekanizması), AB'ye ithal edilen karbon yoğun ürünlerin
            üretiminde ortaya çıkan sera gazı emisyonlarına karbon fiyatı uygulayan mekanizmadır.
            Hilal Alüminyum olarak müşterilerimizi bu sürece hazırlıyoruz.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {TIMELINE.map((s, i) => (
              <div key={s.y} className={i === 1 ? "hilal-card-gold p-4" : "hilal-card p-4"}>
                <p className="flex items-center gap-1.5 font-display text-sm font-black text-[#005A32]">
                  <CalendarDays className="h-4 w-4 text-[#C28E00]" /> {s.y}
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#0D2218]">{s.t}</p>
                <p className="mt-0.5 text-xs text-[#4C6256]">{s.d}</p>
              </div>
            ))}
          </div>

          <a
            href={cbam}
            download="hilal-aluminyum-cbam.jpg"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#005A32] px-5 py-3 text-sm font-extrabold text-[#F5C400] transition-transform hover:-translate-y-0.5"
          >
            <Download className="h-4 w-4" /> Afişi İndir
          </a>
        </ScrollReveal>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
            onClick={() => setOpen(false)}
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
          <img src={cbam} alt="CBAM afişi" className="max-h-full max-w-full rounded-xl object-contain" />
        </div>
      )}
    </section>
  );
}
