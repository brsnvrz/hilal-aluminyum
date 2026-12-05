import { useRef } from "react";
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
        <div className="relative overflow-hidden rounded-[28px] bg-forest-gradient text-white shadow-[0_24px_60px_-20px_rgba(0,56,30,0.58)] border border-[#0E7D4A]/45 p-3 sm:p-4">
          <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-30" />

          <div className="relative z-10 flex justify-center">
            <video
              ref={ref}
              src="/video/cbam-hilal.mp4"
              poster="/video/cbam-hilal-poster.jpg"
              className="pointer-events-none aspect-[9/16] h-[460px] max-h-[75vh] select-none rounded-[20px] bg-[#002D18] object-contain sm:h-[540px]"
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
      </ScrollReveal>
    </section>
  );
}
