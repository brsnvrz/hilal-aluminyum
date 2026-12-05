import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/site/MotionPrimitives";

export function HeroCbamVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  // Video hiçbir şekilde durmasın: durdurulursa hemen devam ettir.
  const keepPlaying = () => {
    const v = ref.current;
    if (v && v.paused) void v.play().catch(() => {});
  };

  return (
    <section className="container-x pt-6">
      <ScrollReveal direction="up">
        <div className="relative overflow-hidden rounded-[28px] border border-[#0E7D4A]/45 bg-forest-gradient text-white shadow-[0_24px_60px_-20px_rgba(0,56,30,0.58)]">
          <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-30" />
          <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#F5C400]/16 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#10B981]/20 blur-3xl" />

          <div className="relative z-10 grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-[1.25fr_auto] lg:gap-12 lg:p-12">
            {/* Sol: CBAM Başlık & Öne Çıkanlar */}
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F5C400] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#00381E] shadow-gold">
                <Leaf className="h-3.5 w-3.5" />
                <span>AVRUPA BİRLİĞİ · CBAM</span>
              </div>

              <h2 className="font-display text-3xl font-black leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[46px]">
                Sürdürülebilir Üretimle{" "}
                <span className="text-[#F5C400] drop-shadow-[0_2px_18px_rgba(245,196,0,0.3)]">
                  CBAM Sürecine Hazırız
                </span>
              </h2>

              <p className="max-w-xl text-sm leading-relaxed text-[#CBE6D7] sm:text-base">
                Üretimden karbon ayak izi verisine kadar Avrupa Birliği Sınırda Karbon Düzenleme
                Mekanizması (CBAM) sürecinde Hilal Alüminyum olarak yanınızdayız.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  asChild
                  size="lg"
                  className="sheen-hover h-12 rounded-2xl border-0 bg-gold-gradient px-6 font-extrabold text-[#00381E] shadow-gold transition-transform hover:brightness-105 active:scale-95"
                >
                  <Link to="/iletisim">
                    Bilgi İçin İletişime Geçin <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/12 pt-4 text-xs font-semibold text-[#B9DFC9]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5C400]" />
                  Düşük Karbonlu Üretim
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5C400]" />
                  Şeffaf Emisyon Verisi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5C400]" />
                  AB Mevzuatına Tam Uyum
                </span>
              </div>
            </div>

            {/* Sağ: Orijinal 9:16 Dikey Video — Esnemesiz, Kırpılmasız */}
            <div className="mx-auto aspect-[9/16] h-[380px] overflow-hidden rounded-2xl border-2 border-[#F5C400]/40 bg-[#002D18] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.6)] sm:h-[430px]">
              <video
                ref={ref}
                src="/video/cbam-hilal.mp4"
                poster="/video/cbam-hilal-poster.jpg"
                className="pointer-events-none block h-full w-full select-none object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                disablePictureInPicture
                disableRemotePlayback
                controls={false}
                controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                tabIndex={-1}
                onPause={keepPlaying}
                onEnded={keepPlaying}
                onContextMenu={(e) => e.preventDefault()}
                aria-label="Hilal Alüminyum CBAM tanıtım videosu"
              />
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
