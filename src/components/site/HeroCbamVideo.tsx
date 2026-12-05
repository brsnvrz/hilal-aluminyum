import { useRef } from "react";
import { ScrollReveal } from "@/components/site/MotionPrimitives";

const VIDEO_PROPS = {
  src: "/video/cbam-hilal.mp4",
  poster: "/video/cbam-hilal-poster.jpg",
  autoPlay: true,
  muted: true,
  loop: true,
  playsInline: true,
  preload: "auto" as const,
  disablePictureInPicture: true,
  disableRemotePlayback: true,
  controls: false,
  controlsList: "nodownload nofullscreen noremoteplayback noplaybackrate",
  tabIndex: -1,
};

export function HeroCbamVideo() {
  const mainRef = useRef<HTMLVideoElement>(null);
  const bgRef = useRef<HTMLVideoElement>(null);

  // Video hiçbir şekilde durmasın: durdurulursa hemen devam ettir.
  const keepPlaying = (ref: React.RefObject<HTMLVideoElement | null>) => () => {
    const v = ref.current;
    if (v && v.paused) void v.play().catch(() => {});
  };

  return (
    <section className="container-x pt-6">
      <ScrollReveal direction="up">
        <div className="relative overflow-hidden rounded-[28px] border border-[#0E7D4A]/45 bg-forest-gradient shadow-[0_24px_60px_-20px_rgba(0,56,30,0.58)] h-[460px] sm:h-[540px]">
          {/* Arka plan: aynı videonun bulanık, yeşile boyalı hali — çerçeveyi tamamen kaplar */}
          <video
            ref={bgRef}
            {...VIDEO_PROPS}
            className="pointer-events-none absolute inset-0 h-full w-full scale-125 select-none object-cover blur-2xl"
            aria-hidden="true"
            onPause={keepPlaying(bgRef)}
          />
          <div className="pointer-events-none absolute inset-0 bg-[#003B22]/55" />
          <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-30" />

          {/* Ön plan: videonun orijinal hali, kırpılmadan */}
          <video
            ref={mainRef}
            {...VIDEO_PROPS}
            className="pointer-events-none relative z-10 h-full w-full select-none object-contain"
            onPause={keepPlaying(mainRef)}
            onEnded={keepPlaying(mainRef)}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Hilal Alüminyum CBAM tanıtım videosu"
          />
        </div>
      </ScrollReveal>
    </section>
  );
}
