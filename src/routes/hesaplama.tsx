import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ShoppingCart, RotateCcw, Ruler, Layers } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
import { MATERIALS, SHAPES, sectionArea, weightKg, type ShapeId } from "@/lib/metal";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hesaplama")({
  head: () => ({
    meta: [
      { title: "Metal Ağırlık Hesaplama | Hilal Alüminyum" },
      { name: "description", content: "Alüminyum ve çinko için levha, çubuk, boru ve kutu profil ağırlık hesaplayıcı." },
      { property: "og:title", content: "Metal Ağırlık Hesaplama | Hilal Alüminyum" },
      { property: "og:description", content: "Alüminyum ve çinko malzemeleri için online metal ağırlık hesaplayıcı." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const DEFAULT_VALS: Record<ShapeId, Record<string, number>> = {
  kutu: { a: 40, b: 40, t: 2 },
  boru: { d: 50, t: 2.5 },
  levha: { a: 100, t: 3 },
  yuvarlak: { d: 30 },
  kare: { a: 35 },
  altigen: { a: 32 },
};

const FIELD_LIMITS: Record<string, { min: number; max: number; step: number }> = {
  a: { min: 5, max: 250, step: 1 },
  b: { min: 5, max: 250, step: 1 },
  d: { min: 5, max: 250, step: 1 },
  t: { min: 0.5, max: 25, step: 0.5 },
};

function BlueprintPreview({ shape, vals }: { shape: ShapeId; vals: Record<string, number> }) {
  const a = vals["a"] || 40;
  const b = vals["b"] || 40;
  const d = vals["d"] || 50;
  const t = vals["t"] || 2;

  return (
    <div className="bg-blueprint-grid relative flex min-h-[240px] sm:min-h-[260px] flex-col items-center justify-center rounded-2xl border border-[#0E7D4A]/50 p-6 text-white overflow-hidden">
      <div className="absolute top-3 left-3 rounded-lg bg-[#002815]/80 px-2.5 py-1 font-mono text-[10px] font-bold text-[#F5C400] border border-[#F5C400]/30">
        CANLI KESİT ÖNİZLEME
      </div>

      <svg viewBox="0 0 260 180" className="h-44 w-full max-w-[280px] overflow-visible">
        {shape === "kutu" && (() => {
          const ratio = Math.min(1.6, Math.max(0.55, a / (b || 1)));
          const w = Math.min(130, 88 * ratio);
          const h = Math.min(115, 88 / Math.max(0.65, ratio));
          const x = (260 - w) / 2;
          const y = (180 - h) / 2;
          const wall = Math.min(Math.min(w, h) / 3.2, Math.max(4, t * 2.4));
          return (
            <g className="transition-all duration-300">
              <rect x={x} y={y} width={w} height={h} rx="4" fill="#F5C400" fillOpacity="0.16" stroke="#F5C400" strokeWidth="3" />
              <rect x={x + wall} y={y + wall} width={Math.max(4, w - wall * 2)} height={Math.max(4, h - wall * 2)} rx="2" fill="#003B20" stroke="#F5C400" strokeWidth="2" />
              <text x="130" y={y - 10} textAnchor="middle" fill="#F5C400" fontSize="11" fontFamily="monospace" fontWeight="700">
                A: {a} mm
              </text>
              <text x={x - 10} y="94" textAnchor="end" fill="#F5C400" fontSize="11" fontFamily="monospace" fontWeight="700">
                B: {b} mm
              </text>
              <text x={x + w + 10} y="94" textAnchor="start" fill="#A7E3C3" fontSize="10" fontFamily="monospace" fontWeight="700">
                Et: {t} mm
              </text>
            </g>
          );
        })()}

        {shape === "boru" && (() => {
          const r = 56;
          const wall = Math.min(r - 8, Math.max(5, t * 2.8));
          return (
            <g>
              <circle cx="130" cy="90" r={r} fill="#F5C400" fillOpacity="0.16" stroke="#F5C400" strokeWidth="3" />
              <circle cx="130" cy="90" r={r - wall} fill="#003B20" stroke="#F5C400" strokeWidth="2" />
              <text x="130" y="22" textAnchor="middle" fill="#F5C400" fontSize="11" fontFamily="monospace" fontWeight="700">
                Ø {d} mm
              </text>
              <text x="196" y="94" textAnchor="start" fill="#A7E3C3" fontSize="10" fontFamily="monospace" fontWeight="700">
                Et: {t} mm
              </text>
            </g>
          );
        })()}

        {shape === "levha" && (() => {
          const w = 150;
          const h = Math.min(48, Math.max(12, t * 3.2));
          const x = (260 - w) / 2;
          const y = (180 - h) / 2;
          return (
            <g>
              <rect x={x} y={y} width={w} height={h} rx="3" fill="#F5C400" fillOpacity="0.28" stroke="#F5C400" strokeWidth="3" />
              <text x="130" y={y - 12} textAnchor="middle" fill="#F5C400" fontSize="11" fontFamily="monospace" fontWeight="700">
                Genişlik: {a} mm
              </text>
              <text x="130" y={y + h + 20} textAnchor="middle" fill="#A7E3C3" fontSize="11" fontFamily="monospace" fontWeight="700">
                Kalınlık: {t} mm
              </text>
            </g>
          );
        })()}

        {shape === "yuvarlak" && (
          <g>
            <circle cx="130" cy="90" r="54" fill="#F5C400" fillOpacity="0.24" stroke="#F5C400" strokeWidth="3" />
            <line x1="76" y1="90" x2="184" y2="90" stroke="#F5C400" strokeDasharray="4 4" strokeWidth="1.5" />
            <text x="130" y="24" textAnchor="middle" fill="#F5C400" fontSize="11" fontFamily="monospace" fontWeight="700">
              Dolu Çap: Ø {d} mm
            </text>
          </g>
        )}

        {shape === "kare" && (
          <g>
            <rect x="82" y="42" width="96" height="96" rx="4" fill="#F5C400" fillOpacity="0.24" stroke="#F5C400" strokeWidth="3" />
            <text x="130" y="30" textAnchor="middle" fill="#F5C400" fontSize="11" fontFamily="monospace" fontWeight="700">
              Kenar: {a} × {a} mm
            </text>
          </g>
        )}

        {shape === "altigen" && (
          <g>
            <polygon
              points="130,34 178,62 178,118 130,146 82,118 82,62"
              fill="#F5C400"
              fillOpacity="0.24"
              stroke="#F5C400"
              strokeWidth="3"
            />
            <text x="130" y="22" textAnchor="middle" fill="#F5C400" fontSize="11" fontFamily="monospace" fontWeight="700">
              Anahtar Ağzı: {a} mm
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

function Page() {
  const [mat, setMat] = useState<string>(MATERIALS[0].id);
  const [shape, setShape] = useState<ShapeId>("kutu");
  const [vals, setVals] = useState<Record<string, number>>(DEFAULT_VALS.kutu);
  const [length, setLength] = useState(6000);
  const [qty, setQty] = useState(10);

  const material = MATERIALS.find((m) => m.id === mat)!;
  const density = material.density;
  const s = SHAPES.find((x) => x.id === shape)!;

  const areaMm2 = sectionArea(shape, vals);
  const kg = weightKg(shape, vals, length, density, qty);
  const perM = weightKg(shape, vals, 1000, density, 1);
  const singleBarKg = weightKg(shape, vals, length, density, 1);
  const totalMeters = (length * qty) / 1000;
  const lengthPct = Math.min(100, Math.max(8, (length / 6500) * 100));

  const handleSelectShape = (nextShape: ShapeId) => {
    setShape(nextShape);
    setVals(DEFAULT_VALS[nextShape]);
  };

  const dimsText = s.fields.map((f) => `${vals[f.key] ?? 0}mm`).join("×");
  const quoteSummary = `${material.label} ${s.label} (${dimsText}, ${(length / 1000).toFixed(2)}m × ${qty} adet = ${kg.toFixed(2)} kg)`;

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Mühendislik Aracı"
        title="Canlı Metal Ağırlık & Kesit Hesaplayıcı"
        text="Kesit tipini ve ölçüleri kaydırıcılarla veya doğrudan sayı girerek ayarlayın; kesit alanı, birim ağırlık ve toplam tonaj anında hesaplansın."
      />

      <section className="container-x py-10 space-y-6">
        {/* Top Pill Selectors (App Style: Gold active pill with checkmark) */}
        <ScrollReveal>
          <div className="hilal-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#005A32] mr-1 flex items-center gap-1">
                  <Layers className="h-3.5 w-3.5" /> Kesit:
                </span>
                {SHAPES.map((x) => {
                  const active = shape === x.id;
                  return (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => handleSelectShape(x.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer",
                        active
                          ? "bg-[#F5C400] text-[#00381E] shadow-gold"
                          : "bg-[#F3F7F4] text-[#234131] border border-[#DCE7E0] hover:border-[#005A32]/40"
                      )}
                    >
                      {active && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      {x.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setVals(DEFAULT_VALS[shape]);
                  setLength(6000);
                  setQty(10);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE7E0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#4C6256] hover:border-[#005A32] hover:text-[#005A32] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Sıfırla
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EAF2EC]">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#005A32] mr-1">Malzeme:</span>
              {MATERIALS.map((m) => {
                const active = mat === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMat(m.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer",
                      active
                        ? "bg-[#005A32] text-white shadow-sm"
                        : "bg-white text-[#234131] border border-[#DCE7E0] hover:border-[#005A32]/40"
                    )}
                  >
                    {active && <Check className="h-3.5 w-3.5 text-[#F5C400] stroke-[3]" />}
                    {m.label}
                    <span className={cn("font-mono text-[11px]", active ? "text-[#F5C400]" : "text-[#546B5E]")}>
                      ({m.density} g/cm³)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Main 2-Column Interactive Layout (Blueprint + Live Summary) */}
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left: Blueprint Canvas + Live Length Visualization Bar */}
          <ScrollReveal direction="left" className="space-y-5">
            <div className="hilal-card p-5 space-y-5">
              <BlueprintPreview shape={shape} vals={vals} />

              {/* Canlı Boy Görselleştirme (From Mobile App) */}
              <div className="rounded-2xl bg-[#F4F8F5] border border-[#DCE7E0] p-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#0D2218]">
                  <span className="flex items-center gap-1.5">
                    <Ruler className="h-4 w-4 text-[#005A32]" />
                    Canlı Boy Görselleştirme ({(length / 1000).toFixed(2)} m × {qty} boy)
                  </span>
                  <span className="font-mono text-[#005A32]">{length} mm</span>
                </div>
                <div className="mt-3 h-7 w-full overflow-hidden rounded-xl bg-[#E1ECE5] p-1">
                  <div
                    className="flex h-full items-center justify-end rounded-lg bg-gradient-to-r from-[#005A32] via-[#10B981] to-[#F5C400] px-2.5 text-[11px] font-mono font-extrabold text-[#00381E] transition-all duration-300"
                    style={{ width: `${lengthPct}%` }}
                  >
                    {length} mm
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-[#546B5E]">
                  <span>0 m</span>
                  <span className="text-[#005A32] font-bold">
                    Toplam: {totalMeters.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} m ·{" "}
                    {kg.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} kg
                  </span>
                  <span>6.5 m</span>
                </div>
              </div>
            </div>

            {/* Sliders & Precision Inputs */}
            <div className="hilal-card p-6 space-y-5">
              <h2 className="font-display text-base font-extrabold text-[#0D2218]">
                Ölçü Parametreleri ({material.label} — {density} g/cm³)
              </h2>

              <div className="space-y-5">
                {s.fields.map((f) => {
                  const lim = FIELD_LIMITS[f.key] ?? { min: 1, max: 200, step: 1 };
                  const cur = vals[f.key] ?? 0;
                  const pct = Math.min(100, Math.max(0, ((cur - lim.min) / (lim.max - lim.min)) * 100));
                  return (
                    <div key={f.key} className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <Label className="text-xs font-bold text-[#234131]">{f.label}</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={0}
                            step="any"
                            value={cur}
                            onChange={(e) => setVals({ ...vals, [f.key]: Math.max(0, Number(e.target.value)) })}
                            className="h-8 w-24 rounded-xl bg-[#EAF4EE] border-[#CFE1D6] text-right font-mono text-xs font-extrabold text-[#005A32]"
                          />
                        </div>
                      </div>
                      <input
                        type="range"
                        min={lim.min}
                        max={lim.max}
                        step={lim.step}
                        value={Math.min(lim.max, Math.max(lim.min, cur))}
                        onChange={(e) => setVals({ ...vals, [f.key]: Number(e.target.value) })}
                        className="hilal-slider"
                        style={{
                          background: `linear-gradient(to right, #005A32 0%, #005A32 ${pct}%, #DCE7E0 ${pct}%, #DCE7E0 100%)`,
                        }}
                      />
                    </div>
                  );
                })}

                {/* Boy Uzunluğu Slider */}
                <div className="space-y-2 pt-2 border-t border-[#EAF2EC]">
                  <div className="flex items-center justify-between gap-3">
                    <Label className="text-xs font-bold text-[#234131]">Boy Uzunluğu (mm)</Label>
                    <Input
                      type="number"
                      min={100}
                      step={100}
                      value={length}
                      onChange={(e) => setLength(Math.max(0, Number(e.target.value)))}
                      className="h-8 w-24 rounded-xl bg-[#EAF4EE] border-[#CFE1D6] text-right font-mono text-xs font-extrabold text-[#005A32]"
                    />
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={6500}
                    step={100}
                    value={Math.min(6500, Math.max(500, length))}
                    onChange={(e) => setLength(Number(e.target.value))}
                    className="hilal-slider"
                    style={{
                      background: `linear-gradient(to right, #005A32 0%, #005A32 ${((Math.min(6500, Math.max(500, length)) - 500) / 6000) * 100}%, #DCE7E0 ${((Math.min(6500, Math.max(500, length)) - 500) / 6000) * 100}%, #DCE7E0 100%)`,
                    }}
                  />
                </div>

                {/* Adet Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Label className="text-xs font-bold text-[#234131]">Boy Adedi</Label>
                    <Input
                      type="number"
                      min={1}
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                      className="h-8 w-24 rounded-xl bg-[#EAF4EE] border-[#CFE1D6] text-right font-mono text-xs font-extrabold text-[#005A32]"
                    />
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={200}
                    step={1}
                    value={Math.min(200, Math.max(1, qty))}
                    onChange={(e) => setQty(Number(e.target.value))}
                    className="hilal-slider"
                    style={{
                      background: `linear-gradient(to right, #005A32 0%, #005A32 ${((Math.min(200, Math.max(1, qty)) - 1) / 199) * 100}%, #DCE7E0 ${((Math.min(200, Math.max(1, qty)) - 1) / 199) * 100}%, #DCE7E0 100%)`,
                    }}
                  />
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right: Summary Result Card (Matches App's Crisp Gold-Bordered Card) */}
          <ScrollReveal direction="right">
            <aside className="hilal-card-gold sticky top-24 p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-xl bg-[#EAF4EE] px-3 py-1.5 font-mono text-xs font-extrabold text-[#005A32]">
                  {s.label} · {dimsText}
                </span>
                <span className="rounded-full bg-[#FFF7D6] border border-[#F5C400]/60 px-2.5 py-1 text-[11px] font-bold text-[#00381E]">
                  {material.label}
                </span>
              </div>

              <dl className="space-y-3 text-sm border-b border-[#EAF2EC] pb-5">
                <div className="flex items-center justify-between">
                  <dt className="text-[#546B5E]">Kesit Alanı</dt>
                  <dd className="font-mono font-bold text-[#0D2218] tabular-nums">
                    {areaMm2.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} mm²
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#546B5E]">Birim Ağırlık (kg/m)</dt>
                  <dd className="font-mono font-bold text-[#0D2218] tabular-nums">
                    {perM.toLocaleString("tr-TR", { maximumFractionDigits: 3 })} kg/m
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#546B5E]">Tek Boy ({(length / 1000).toFixed(2)} m)</dt>
                  <dd className="font-mono font-bold text-[#0D2218] tabular-nums">
                    {singleBarKg.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} kg
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#546B5E]">Toplam Uzunluk</dt>
                  <dd className="font-mono font-bold text-[#0D2218] tabular-nums">
                    {totalMeters.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} m
                  </dd>
                </div>
              </dl>

              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#005A32]">
                    TOPLAM AĞIRLIK
                  </p>
                  <p className="text-xs text-[#546B5E] mt-0.5">{qty} adet · {density} g/cm³</p>
                </div>
                <p className="font-display text-4xl sm:text-5xl font-black text-[#005A32] tabular-nums">
                  {kg.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}
                  <span className="ml-1.5 text-xl font-bold text-[#546B5E]">kg</span>
                </p>
              </div>

              <Link
                to="/teklif-al"
                search={{ urun: quoteSummary }}
                className="sheen-hover flex w-full items-center justify-center gap-2 rounded-2xl bg-forest-gradient py-4 px-5 text-sm font-extrabold text-white shadow-lg transition-all hover:brightness-110 active:scale-[0.99]"
              >
                <ShoppingCart className="h-4.5 w-4.5 text-[#F5C400]" />
                <span>Teklif Listesine Ekle / Teklif Al</span>
              </Link>
            </aside>
          </ScrollReveal>
        </div>
      </section>
    </SiteLayout>
  );
}
