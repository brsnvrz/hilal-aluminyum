import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { RefreshCw, TrendingUp, Check, ShoppingCart, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import hilalMark from "@/assets/brand/hilal-mark.png";

/* ─── 1. SCROLL PROGRESS BAR ──────────────────────────────────────────────── */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-[3px] bg-transparent pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-[#005A32] via-[#10B981] to-[#F5C400] transition-[width] duration-100 ease-out shadow-[0_0_8px_rgba(245,196,0,0.65)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

/* ─── 2. SCROLL REVEAL ────────────────────────────────────────────────────── */
type RevealDirection = "up" | "down" | "left" | "right" | "scale";

export function ScrollReveal({
  children,
  direction = "up",
  delay = 0,
  className,
}: {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dirClass =
    direction === "up"
      ? "reveal-up"
      : direction === "down"
      ? "reveal-down"
      : direction === "left"
      ? "reveal-left"
      : direction === "right"
      ? "reveal-right"
      : "reveal-scale";

  return (
    <div
      ref={ref}
      className={cn("reveal-base", dirClass, visible && "reveal-visible", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ─── 3. ANIMATED COUNTER ─────────────────────────────────────────────────── */
export function AnimatedCounter({
  end,
  prefix = "",
  suffix = "",
  duration = 1400,
  locale = "tr-TR",
}: {
  end: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  locale?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(end);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true;
            const start = performance.now();
            const step = (now: number) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              setVal(Math.round(eased * end));
              if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {val.toLocaleString(locale)}
      {suffix}
    </span>
  );
}

/* ─── 4. GLOWING HILAL GOLDEN ORB EMBLEM (From Mobile App Hero) ───────────── */
export function HilalOrbEmblem({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const dims =
    size === "lg"
      ? "h-44 w-44 sm:h-52 sm:w-52"
      : size === "sm"
      ? "h-24 w-24"
      : "h-32 w-32 sm:h-36 sm:w-36";

  return (
    <div className={cn("relative inline-flex items-center justify-center select-none", dims, className)}>
      {/* Outer dashed rotating orbital ring */}
      <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#F5C400]/40 animate-hilal-orbit" />
      {/* Pulsing glow ring */}
      <div className="absolute inset-2.5 rounded-full border-[3px] border-[#F5C400] bg-[#00381E]/90 animate-hilal-glow flex items-center justify-center shadow-2xl">
        <div className="relative flex flex-col items-center justify-center p-4">
          <img
            src={hilalMark}
            alt="Hilal Alüminyum Amblem"
            className="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-[0_0_16px_rgba(245,196,0,0.65)]"
          />
        </div>
      </div>
      {/* Orbiting gold dot */}
      <span className="absolute -top-1 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-[#F5C400] shadow-[0_0_10px_#F5C400]" />
    </div>
  );
}

/* ─── 5. LIVE LME ALUMINUM & FX TICKER CARD (From Mobile App) ─────────────── */
const BASE_SERIES = [2718, 2732, 2726, 2748, 2762, 2755, 2774, 2786];

export function LiveLmeTickerCard() {
  const [series, setSeries] = useState(BASE_SERIES);
  const [usdTry, setUsdTry] = useState(38.45);
  const [eurTry, setEurTry] = useState(41.82);
  const [refreshing, setRefreshing] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const lmeTon = series[series.length - 1] ?? 2786;
  const prevTon = series[0] ?? 2718;
  const diff = lmeTon - prevTon;
  const pct = (diff / prevTon) * 100;
  const aluUsdKg = lmeTon / 1000;
  const aluTryKg = aluUsdKg * usdTry;

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      const jitter = Math.round((Math.random() - 0.42) * 18);
      const next = Math.max(2680, Math.min(2890, lmeTon + jitter));
      setSeries((prev) => [...prev.slice(1), next]);
      setUsdTry((u) => Number((u + (Math.random() - 0.5) * 0.14).toFixed(2)));
      setEurTry((e) => Number((e + (Math.random() - 0.5) * 0.16).toFixed(2)));
      setRefreshing(false);
    }, 520);
  };

  // Build SVG sparkline path
  const width = 340;
  const height = 82;
  const minV = Math.min(...series) - 10;
  const maxV = Math.max(...series) + 10;
  const points = series.map((val, idx) => {
    const x = (idx / (series.length - 1)) * width;
    const y = height - ((val - minV) / (maxV - minV || 1)) * (height - 14) - 7;
    return { x, y, val };
  });
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;
  const activePoint = (hoverIdx !== null ? points[hoverIdx] : points[points.length - 1]) ?? { x: width, y: height / 2, val: lmeTon };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-forest-card text-white shadow-[0_20px_50px_-20px_rgba(0,58,32,0.55)] border border-[#0D7D4B]/40">
      {/* Ambient emerald radial glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#10B981]/15 blur-3xl" />

      <div className="p-6 sm:p-7">
        {/* Top Row: Title + Live Status + Refresh */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#F5C400] text-[#00381E] shadow-gold">
              <TrendingUp className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white">
                Anlık Alüminyum Borsası (LME) &amp; Döviz
              </h3>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-[#A8D5BC]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22C55E]" />
                </span>
                <span>Referans Piyasa Göstergesi (ALI=F / FX)</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Verileri Güncelle"
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-[#F5C400] transition-all hover:bg-white/15 hover:scale-105 active:scale-95"
          >
            <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
          </button>
        </div>

        {/* Middle Row: Big Gold Price + Interactive Sparkline */}
        <div className="mt-6 grid items-end gap-6 md:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#94C9AC]">
              ALÜMİNYUM (TON)
            </p>
            <p className="mt-1 font-display text-4xl sm:text-5xl font-black tracking-tight text-[#F5C400] tabular-nums">
              ${activePoint.val.toFixed(1)}
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/20 border border-[#10B981]/40 px-3 py-1 text-xs font-bold text-[#6EE7B7]">
              <span>
                {diff >= 0 ? "▲" : "▼"} {diff >= 0 ? "+" : ""}
                {pct.toFixed(2)}% ({diff >= 0 ? "+" : ""}${diff.toFixed(1)})
              </span>
            </div>
          </div>

          {/* Interactive SVG Area Chart */}
          <div className="relative">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="h-24 w-full overflow-visible"
              onMouseLeave={() => setHoverIdx(null)}
            >
              <defs>
                <linearGradient id="lmeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22C55E" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#22C55E" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#lmeAreaGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#34D399"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-spark-draw"
              />
              {/* Interactive hover columns */}
              {points.map((p, idx) => (
                <g key={idx} onMouseEnter={() => setHoverIdx(idx)} className="cursor-pointer">
                  <rect
                    x={p.x - width / (series.length * 2)}
                    y={0}
                    width={width / series.length}
                    height={height}
                    fill="transparent"
                  />
                  {(hoverIdx === idx || (hoverIdx === null && idx === points.length - 1)) && (
                    <>
                      <circle cx={p.x} cy={p.y} r="8" fill="#F5C400" fillOpacity="0.25" />
                      <circle cx={p.x} cy={p.y} r="4.5" fill="#F5C400" stroke="#00381E" strokeWidth="2" />
                    </>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Metric Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 bg-[#002E19]/75 border-t border-white/10">
        {[
          { label: "Alu $/kg", value: `$${aluUsdKg.toFixed(2)}` },
          { label: "Alu ₺/kg", value: `₺${aluTryKg.toFixed(1)}` },
          { label: "USD / ₺", value: `₺${usdTry.toFixed(2)}` },
          { label: "EUR / ₺", value: `₺${eurTry.toFixed(2)}` },
        ].map((item) => (
          <div key={item.label} className="px-5 py-3.5 text-center">
            <p className="text-[11px] font-medium text-[#8EC2A6]">{item.label}</p>
            <p className="mt-0.5 font-mono text-sm sm:text-base font-bold text-white tabular-nums">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── 6. INTERACTIVE RAL / ELOKSAL / AHŞAP DESEN KARTELASI (From App) ─────── */
type SurfaceCategory = "ral" | "eloksal" | "ahsap";

interface SwatchItem {
  code: string;
  name: string;
  category: SurfaceCategory;
  categoryLabel: string;
  bg: string;
  darkText?: boolean;
}

const SWATCHES: SwatchItem[] = [
  // RAL Toz Boya
  { code: "RAL 7016", name: "Antrasit Gri", category: "ral", categoryLabel: "RAL Toz Boya", bg: "linear-gradient(135deg, #2d3339 0%, #3d444c 55%, #23282d 100%)" },
  { code: "RAL 9005", name: "Jet Siyah (Mat)", category: "ral", categoryLabel: "RAL Toz Boya", bg: "linear-gradient(135deg, #111315 0%, #232629 50%, #0b0c0d 100%)" },
  { code: "RAL 9016", name: "Trafik Beyaz", category: "ral", categoryLabel: "RAL Toz Boya", bg: "linear-gradient(135deg, #f4f6f5 0%, #ffffff 55%, #e4e9e6 100%)", darkText: true },
  { code: "RAL 9006", name: "Metalik Alüminyum Gri", category: "ral", categoryLabel: "RAL Toz Boya", bg: "linear-gradient(135deg, #989fa5 0%, #c6ccd1 50%, #868d93 100%)", darkText: true },
  { code: "RAL 7024", name: "Grafit Gri", category: "ral", categoryLabel: "RAL Toz Boya", bg: "linear-gradient(135deg, #3c4146 0%, #52585f 50%, #31353a 100%)" },
  { code: "RAL 8014", name: "Sepya Kahve", category: "ral", categoryLabel: "RAL Toz Boya", bg: "linear-gradient(135deg, #3e2e24 0%, #554033 50%, #2f221a 100%)" },
  { code: "RAL 1013", name: "İnci Beyazı / Krem", category: "ral", categoryLabel: "RAL Toz Boya", bg: "linear-gradient(135deg, #e7e2d3 0%, #f4f0e4 55%, #dbd4c1 100%)", darkText: true },
  { code: "RAL 6005", name: "Yosun Yeşili (Hilal)", category: "ral", categoryLabel: "RAL Toz Boya", bg: "linear-gradient(135deg, #003e22 0%, #0a6139 50%, #00321b 100%)" },
  // Eloksal
  { code: "ELX-NAT", name: "Doğal Mat Eloksal", category: "eloksal", categoryLabel: "Eloksal", bg: "linear-gradient(135deg, #b8bec3 0%, #dde2e6 48%, #9fa6ac 100%)", darkText: true },
  { code: "ELX-INX", name: "İnox / Paslanmaz Fırçalı", category: "eloksal", categoryLabel: "Eloksal", bg: "linear-gradient(135deg, #8c9298 0%, #bcc2c8 45%, #757b81 100%)", darkText: true },
  { code: "ELX-BRZ", name: "Bronz Eloksal", category: "eloksal", categoryLabel: "Eloksal", bg: "linear-gradient(135deg, #5c4632 0%, #82644a 48%, #473525 100%)" },
  { code: "ELX-GLD", name: "Şampanya / Altın Eloksal", category: "eloksal", categoryLabel: "Eloksal", bg: "linear-gradient(135deg, #b5975a 0%, #dfc486 48%, #9b7e45 100%)", darkText: true },
  // Ahşap Desen
  { code: "WOOD-OAK", name: "Altın Meşe (Golden Oak)", category: "ahsap", categoryLabel: "Ahşap Desen", bg: "repeating-linear-gradient(165deg, rgba(60,30,10,0.14) 0px, rgba(60,30,10,0.14) 3px, transparent 3px, transparent 14px), linear-gradient(135deg, #8c5a2b 0%, #b77e45 50%, #75481f 100%)" },
  { code: "WOOD-WLN", name: "Koyu Ceviz (Walnut)", category: "ahsap", categoryLabel: "Ahşap Desen", bg: "repeating-linear-gradient(165deg, rgba(20,10,5,0.22) 0px, rgba(20,10,5,0.22) 3px, transparent 3px, transparent 13px), linear-gradient(135deg, #4a2e1d 0%, #6b452d 50%, #372114 100%)" },
  { code: "WOOD-MHG", name: "Maun (Mahogany)", category: "ahsap", categoryLabel: "Ahşap Desen", bg: "repeating-linear-gradient(165deg, rgba(40,12,8,0.2) 0px, rgba(40,12,8,0.2) 2px, transparent 2px, transparent 12px), linear-gradient(135deg, #5d241a 0%, #81372a 50%, #481a12 100%)" },
  { code: "WOOD-TEK", name: "Tik Ağacı (Teak)", category: "ahsap", categoryLabel: "Ahşap Desen", bg: "repeating-linear-gradient(165deg, rgba(60,35,10,0.16) 0px, rgba(60,35,10,0.16) 3px, transparent 3px, transparent 15px), linear-gradient(135deg, #7c4d25 0%, #9f6736 50%, #633b1b 100%)" },
];

export function RalSurfacePreviewer() {
  const [tab, setTab] = useState<SurfaceCategory>("ral");
  const filtered = SWATCHES.filter((s) => s.category === tab);
  const [selected, setSelected] = useState<SwatchItem>(SWATCHES[0]!);

  const handleTabChange = (nextTab: SurfaceCategory) => {
    setTab(nextTab);
    const first = SWATCHES.find((s) => s.category === nextTab);
    if (first) setSelected(first);
  };

  return (
    <div className="space-y-5">
      {/* Dark Forest Preview Frame (Matching Mobile App) */}
      <div className="rounded-3xl bg-forest-card p-5 sm:p-7 text-white shadow-xl border border-[#0E7A49]/40">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> QUALICOAT &amp; QUALANOD Yüzey Teknolojisi
            </p>
            <h3 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-white">
              RAL, Eloksal &amp; Ahşap Desen Kartelası
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#B3D8C3]">
              Dikey boyahane ve Qualanod eloksal yüzeylerini canlı metalik ışık yansımasıyla inceleyin.
            </p>
          </div>
        </div>

        {/* Live Metallic Sheen Swatch Banner */}
        <div
          className="metallic-sheen mt-5 flex min-h-[155px] sm:min-h-[180px] flex-col justify-between rounded-2xl border border-white/20 p-5 sm:p-6 shadow-inner transition-all duration-500"
          style={{ background: selected.bg }}
        >
          <div className="relative z-10 flex items-center justify-between gap-3">
            <span className="rounded-lg bg-[#002815]/80 backdrop-blur px-3 py-1 font-mono text-xs font-bold text-[#F5C400] border border-[#F5C400]/30">
              {selected.code}
            </span>
            <span className="rounded-lg bg-[#002815]/75 backdrop-blur px-3 py-1 text-xs font-semibold text-white">
              {selected.categoryLabel}
            </span>
          </div>
          <div className="relative z-10 mt-8">
            <p
              className={cn(
                "font-display text-2xl sm:text-3xl font-black tracking-tight",
                selected.darkText ? "text-[#0D2218]" : "text-white drop-shadow"
              )}
            >
              {selected.name}
            </p>
          </div>
        </div>

        {/* Full-width Gold CTA Button */}
        <Link
          to="/teklif-al"
          search={{ urun: `${selected.code} - ${selected.name} (${selected.categoryLabel})` }}
          className="sheen-hover mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gold-gradient py-3.5 px-5 text-sm font-extrabold text-[#00381E] shadow-gold transition-all hover:brightness-105 active:scale-[0.99]"
        >
          <ShoppingCart className="h-4 w-4 stroke-[2.5]" />
          <span>{selected.code} Rengini Teklife Ekle</span>
        </Link>
      </div>

      {/* Category Pill Tabs (Gold active, White inactive) */}
      <div className="grid grid-cols-3 gap-2.5">
        {(
          [
            { id: "ral", label: "RAL Toz Boya" },
            { id: "eloksal", label: "Eloksal" },
            { id: "ahsap", label: "Ahşap Desen" },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabChange(item.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-2xl py-3 px-3 text-xs sm:text-sm font-bold transition-all cursor-pointer",
                active
                  ? "bg-[#F5C400] text-[#00381E] shadow-gold"
                  : "bg-white text-[#234131] border border-[#DCE7E0] hover:border-[#005A32]/40 hover:bg-[#F7FBF8]"
              )}
            >
              {active && <Check className="h-4 w-4 stroke-[2.8] shrink-0" />}
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Swatch Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {filtered.map((swatch) => {
          const isSelected = selected.code === swatch.code;
          return (
            <button
              key={swatch.code}
              type="button"
              onClick={() => setSelected(swatch)}
              className={cn(
                "flex items-center gap-3.5 rounded-2xl bg-white p-3.5 text-left transition-all cursor-pointer",
                isSelected
                  ? "border-2 border-[#005A32] ring-2 ring-[#005A32]/15 shadow-md -translate-y-0.5"
                  : "border border-[#DCE7E0] hover:border-[#005A32]/40 hover:-translate-y-0.5 hover:shadow-sm"
              )}
            >
              <div
                className="relative grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-black/10 shadow-inner"
                style={{ background: swatch.bg }}
              >
                {isSelected && (
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-[#005A32] text-[#F5C400] shadow">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-mono text-xs font-extrabold text-[#0D2218] truncate">{swatch.code}</p>
                <p className="text-xs text-[#546B5E] truncate mt-0.5">{swatch.name}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
