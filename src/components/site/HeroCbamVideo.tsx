import { useRef, useState } from "react";
import { Volume2, VolumeX, Play } from "lucide-react";

export function HeroCbamVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) void v.play();
  };

  const togglePlay = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  return (
    <div className="relative mx-auto h-full w-full max-w-[250px] overflow-hidden rounded-3xl border border-white/20 bg-[#002D18] shadow-2xl">
      <video
        ref={ref}
        src="/video/cbam-hilal.mp4"
        poster="/video/cbam-hilal-poster.jpg"
        className="aspect-[9/16] h-full w-full cursor-pointer object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label="Hilal Alüminyum CBAM tanıtım videosu"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#002E19]/70 to-transparent" />
      <span className="absolute left-3 top-3 rounded-full bg-[#F5C400] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#00381E] shadow">
        CBAM · Sürece hazır mısınız?
      </span>

      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          className="absolute inset-0 grid place-items-center bg-black/25"
          aria-label="Videoyu oynat"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full bg-[#F5C400] text-[#00381E] shadow-gold">
            <Play className="h-6 w-6 translate-x-0.5 fill-current" />
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={toggleSound}
        className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-[#002E19]/75 text-white backdrop-blur transition hover:bg-[#005A32]"
        aria-label={muted ? "Sesi aç" : "Sesi kapat"}
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#F5C400]" />}
      </button>
    </div>
  );
}
