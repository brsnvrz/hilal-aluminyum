import { ScrollReveal } from "@/components/site/MotionPrimitives";

export function HeroCbamVideo() {
  return (
    <section className="container-x pt-6">
      <ScrollReveal direction="up">
        <div className="relative overflow-hidden rounded-[28px] bg-forest-gradient text-white shadow-[0_24px_60px_-20px_rgba(0,56,30,0.58)] border border-[#0E7D4A]/45">
          <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-30" />
          <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#F5C400]/16 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#10B981]/20 blur-3xl" />

          <div className="relative z-10 flex justify-center p-5 sm:p-8">
            <video
              src="/video/cbam-hilal.mp4"
              poster="/video/cbam-hilal-poster.jpg"
              className="aspect-[9/16] h-[420px] max-h-[70vh] rounded-2xl border border-white/20 object-cover shadow-2xl sm:h-[480px]"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="Hilal Alüminyum CBAM tanıtım videosu"
            />
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
