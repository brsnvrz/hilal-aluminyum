import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Send,
  MessageCircle,
  CheckCircle2,
  Ruler,
  Layers,
  Sparkles,
  Grid2X2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
import { submitQuote, getPublicActiveWhatsapp } from "@/lib/api.functions";
import { useLanguage } from "@/lib/i18n";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pencere-talebi")({
  head: () => ({
    meta: [
      { title: "Otomatik Pencere Talep Sistemi | Hilal Alüminyum" },
      {
        name: "description",
        content:
          "Alüminyum pencere ve sürme sistemleriniz için ölçü, seri, cam ve renk seçerek saniyeler içinde otomatik fiyat talebi oluşturun.",
      },
      { property: "og:title", content: "Otomatik Pencere Talep Sistemi | Hilal Alüminyum" },
      {
        property: "og:description",
        content: "Canlı pencere önizleme ve tek tıkla otomatik teklif talep sistemi.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PencereTalebiPage,
});

type WindowTypeId = "tek-kanat" | "cift-kanat" | "surme" | "vasistas" | "sabit-acilir" | "hebeschiebe";

interface WindowTypeOption {
  id: WindowTypeId;
  label: string;
  sub: string;
  defaultW: number;
  defaultH: number;
}

const WINDOW_TYPES: WindowTypeOption[] = [
  { id: "tek-kanat", label: "Tek Kanat Açılır", sub: "Standart pencere / çift açılım", defaultW: 900, defaultH: 1300 },
  { id: "cift-kanat", label: "Çift Kanat Açılır", sub: "Geniş pencere / orta kayıtlı", defaultW: 1500, defaultH: 1400 },
  { id: "surme", label: "Sürme Pencere / Kapı", sub: "2 raylı kolay sürgülü sistem", defaultW: 2000, defaultH: 2100 },
  { id: "vasistas", label: "Vasistas (Üstten Açılır)", sub: "Banyo, merdiven ve havalandırma", defaultW: 800, defaultH: 600 },
  { id: "sabit-acilir", label: "Sabit + Açılır", sub: "Panoramik sabit cam + tek kanat", defaultW: 1800, defaultH: 1400 },
  { id: "hebeschiebe", label: "Hebeschiebe (Kaldır-Sür)", sub: "Büyük teras ve villa açıklıkları", defaultW: 3000, defaultH: 2300 },
];

const SERIES_OPTIONS = [
  { id: "thermal-70", label: "Isı Yalıtımlı 70mm Seri", badge: "Önerilen" },
  { id: "thermal-60", label: "Isı Yalıtımlı 60mm Seri", badge: "Ekonomik Yalıtım" },
  { id: "non-thermal", label: "Isı Yalıtımsız 55mm Seri", badge: "İç Mekan / Standart" },
  { id: "sliding-thermal", label: "Yalıtımlı Sürme Serisi", badge: "Sürme / Teras" },
];

const GLASS_OPTIONS = [
  { id: "cift-isicam", label: "Çift Cam (4+16+4 Isıcam Konfor)" },
  { id: "uclu-cam", label: "Üçlü Cam (Yüksek Isı & Ses Yalıtımı)" },
  { id: "lamine-temper", label: "Temperli / Lamine Güvenlik Camı" },
  { id: "camsiz", label: "Sadece Alüminyum Profil (Camsız)" },
];

const COLOR_OPTIONS = [
  { code: "RAL 7016", label: "Antrasit Gri", hex: "#353B41" },
  { code: "RAL 9005", label: "Mat Siyah", hex: "#17191B" },
  { code: "RAL 9016", label: "Trafik Beyaz", hex: "#F2F4F3" },
  { code: "ELX-NAT", label: "Doğal Mat Eloksal", hex: "#C2C7CC" },
  { code: "WOOD-OAK", label: "Altın Meşe (Ahşap)", hex: "#9A6736" },
  { code: "OZEL-RAL", label: "Özel RAL Kodu", hex: "#005A32" },
];

const QUICK_SIZES = [
  { label: "80 × 120 cm", w: 800, h: 1200 },
  { label: "100 × 130 cm", w: 1000, h: 1300 },
  { label: "120 × 140 cm", w: 1200, h: 1400 },
  { label: "150 × 150 cm", w: 1500, h: 1500 },
  { label: "200 × 210 cm", w: 2000, h: 2100 },
  { label: "260 × 220 cm", w: 2600, h: 2200 },
];

interface WindowRequestItem {
  id: string;
  typeLabel: string;
  seriesLabel: string;
  glassLabel: string;
  colorCode: string;
  colorLabel: string;
  widthMm: number;
  heightMm: number;
  qty: number;
}

function WindowSvgPreview({
  type,
  widthMm,
  heightMm,
  frameHex,
}: {
  type: WindowTypeId;
  widthMm: number;
  heightMm: number;
  frameHex: string;
}) {
  const ratio = Math.min(1.65, Math.max(0.55, widthMm / (heightMm || 1)));
  const w = Math.min(180, 128 * ratio);
  const h = Math.min(148, 128 / Math.max(0.65, ratio));
  const x = (260 - w) / 2;
  const y = (190 - h) / 2;
  const pad = 9;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;
  const midX = x + w / 2;
  const isLightFrame = frameHex.toLowerCase() === "#f2f4f3";

  return (
    <div className="bg-blueprint-grid relative flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-[#0E7D4A]/50 p-5 text-white overflow-hidden">
      <div className="absolute top-3 left-3 rounded-lg bg-[#002815]/85 px-2.5 py-1 font-mono text-[10px] font-bold text-[#F5C400] border border-[#F5C400]/30">
        CANLI PENCERE ÖNİZLEME
      </div>
      <div className="absolute top-3 right-3 rounded-lg bg-[#002815]/85 px-2.5 py-1 font-mono text-[10px] font-bold text-[#A7E3C3] border border-white/15">
        {((widthMm * heightMm) / 1_000_000).toFixed(2)} m²
      </div>

      <svg viewBox="0 0 260 190" className="h-44 w-full max-w-[290px] overflow-visible">
        {/* Outer Aluminium Frame */}
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx="3"
          fill={frameHex}
          stroke={isLightFrame ? "#94A3B8" : "#F5C400"}
          strokeWidth="2.2"
        />
        {/* Glass Area */}
        <rect
          x={x + pad}
          y={y + pad}
          width={innerW}
          height={innerH}
          fill="#7DD3FC"
          fillOpacity="0.28"
          stroke="#BAE6FD"
          strokeWidth="1.2"
        />

        {/* Opening lines by type */}
        {type === "tek-kanat" && (
          <g stroke="#F5C400" strokeWidth="1.3" strokeDasharray="4 3" fill="none">
            <polyline points={`${x + pad},${y + pad} ${x + w - pad},${y + h / 2} ${x + pad},${y + h - pad}`} />
            <circle cx={x + w - pad - 5} cy={y + h / 2} r="3" fill="#F5C400" stroke="none" />
          </g>
        )}

        {type === "cift-kanat" && (
          <g>
            <rect x={midX - 3} y={y + pad} width="6" height={innerH} fill={frameHex} />
            <g stroke="#F5C400" strokeWidth="1.2" strokeDasharray="4 3" fill="none">
              <polyline points={`${x + pad},${y + pad} ${midX - 4},${y + h / 2} ${x + pad},${y + h - pad}`} />
              <polyline points={`${x + w - pad},${y + pad} ${midX + 4},${y + h / 2} ${x + w - pad},${y + h - pad}`} />
            </g>
          </g>
        )}

        {(type === "surme" || type === "hebeschiebe") && (
          <g>
            <rect x={midX - 3} y={y + pad} width="6" height={innerH} fill={frameHex} />
            {/* Sliding arrows */}
            <line x1={x + pad + 14} y1={y + h / 2} x2={midX - 14} y2={y + h / 2} stroke="#F5C400" strokeWidth="2" />
            <polyline
              points={`${midX - 20},${y + h / 2 - 5} ${midX - 13},${y + h / 2} ${midX - 20},${y + h / 2 + 5}`}
              fill="none"
              stroke="#F5C400"
              strokeWidth="2"
            />
            <line x1={midX + 14} y1={y + h / 2} x2={x + w - pad - 14} y2={y + h / 2} stroke="#F5C400" strokeWidth="2" />
            <polyline
              points={`${midX + 20},${y + h / 2 - 5} ${midX + 13},${y + h / 2} ${midX + 20},${y + h / 2 + 5}`}
              fill="none"
              stroke="#F5C400"
              strokeWidth="2"
            />
          </g>
        )}

        {type === "vasistas" && (
          <g stroke="#F5C400" strokeWidth="1.3" strokeDasharray="4 3" fill="none">
            <polyline points={`${x + pad},${y + h - pad} ${x + w / 2},${y + pad} ${x + w - pad},${y + h - pad}`} />
          </g>
        )}

        {type === "sabit-acilir" && (
          <g>
            <rect x={midX - 3} y={y + pad} width="6" height={innerH} fill={frameHex} />
            <line x1={x + pad + 10} y1={y + pad + 10} x2={midX - 10} y2={y + h - pad - 10} stroke="#BAE6FD" strokeWidth="1" opacity="0.7" />
            <line x1={midX - 10} y1={y + pad + 10} x2={x + pad + 10} y2={y + h - pad - 10} stroke="#BAE6FD" strokeWidth="1" opacity="0.7" />
            <polyline
              points={`${x + w - pad},${y + pad} ${midX + 4},${y + h / 2} ${x + w - pad},${y + h - pad}`}
              stroke="#F5C400"
              strokeWidth="1.3"
              strokeDasharray="4 3"
              fill="none"
            />
          </g>
        )}

        {/* Dimension labels */}
        <text x="130" y={y - 8} textAnchor="middle" fill="#F5C400" fontSize="11" fontFamily="monospace" fontWeight="700">
          Genişlik: {widthMm} mm
        </text>
        <text x={x - 8} y="98" textAnchor="end" fill="#A7E3C3" fontSize="10" fontFamily="monospace" fontWeight="700">
          {heightMm} mm
        </text>
      </svg>
    </div>
  );
}

function PencereTalebiPage() {
  const { language } = useLanguage();
  const { data: activeWa } = useQuery({
    queryKey: ["public-whatsapp"],
    queryFn: () => getPublicActiveWhatsapp(),
  });

  // Current configurator state
  const [winType, setWinType] = useState<WindowTypeId>("cift-kanat");
  const [seriesId, setSeriesId] = useState(SERIES_OPTIONS[0]!.id);
  const [glassId, setGlassId] = useState(GLASS_OPTIONS[0]!.id);
  const [colorCode, setColorCode] = useState(COLOR_OPTIONS[0]!.code);
  const [widthMm, setWidthMm] = useState(1500);
  const [heightMm, setHeightMm] = useState(1400);
  const [qty, setQty] = useState(4);

  // Added window items
  const [items, setItems] = useState<WindowRequestItem[]>([]);

  // Contact form
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectedType = WINDOW_TYPES.find((w) => w.id === winType)!;
  const selectedSeries = SERIES_OPTIONS.find((s) => s.id === seriesId)!;
  const selectedGlass = GLASS_OPTIONS.find((g) => g.id === glassId)!;
  const selectedColor = COLOR_OPTIONS.find((c) => c.code === colorCode)!;

  const handleSelectType = (opt: WindowTypeOption) => {
    setWinType(opt.id);
    setWidthMm(opt.defaultW);
    setHeightMm(opt.defaultH);
  };

  const buildCurrentItem = (): WindowRequestItem => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    typeLabel: selectedType.label,
    seriesLabel: selectedSeries.label,
    glassLabel: selectedGlass.label,
    colorCode: selectedColor.code,
    colorLabel: selectedColor.label,
    widthMm: Math.max(300, Math.min(6000, Number(widthMm) || 1000)),
    heightMm: Math.max(300, Math.min(4000, Number(heightMm) || 1200)),
    qty: Math.max(1, Math.min(500, Number(qty) || 1)),
  });

  const handleAddItem = () => {
    const item = buildCurrentItem();
    setItems((prev) => [...prev, item]);
    toast.success(`${item.qty} adet ${item.typeLabel} (${item.widthMm}×${item.heightMm} mm) talep listesine eklendi.`);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  // Effective list: if user didn't click "Add", include their current configured window automatically!
  const effectiveItems = items.length > 0 ? items : [buildCurrentItem()];
  const totalCount = effectiveItems.reduce((sum, i) => sum + i.qty, 0);
  const totalAreaM2 = effectiveItems.reduce((sum, i) => sum + ((i.widthMm * i.heightMm) / 1_000_000) * i.qty, 0);
  const estProfileMeters = effectiveItems.reduce(
    (sum, i) => sum + (((i.widthMm + i.heightMm) * 2) / 1000) * 1.45 * i.qty,
    0
  );

  const formatSummaryText = () => {
    const lines = effectiveItems.map(
      (it, idx) =>
        `${idx + 1}) ${it.typeLabel} | ${it.widthMm}×${it.heightMm} mm | ${it.qty} Adet | ${it.seriesLabel} | ${it.glassLabel} | ${it.colorCode} (${it.colorLabel})`
    );
    return [
      "OTOMATİK PENCERE TALEBİ",
      "-----------------------",
      ...lines,
      "-----------------------",
      `Toplam Pencere: ${totalCount} Adet`,
      `Toplam Alan: ${totalAreaM2.toFixed(2)} m²`,
      `Tahmini Profil Metrajı: ~${estProfileMeters.toFixed(1)} m`,
      notes.trim() ? `Notlar: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleAutoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Lütfen Ad Soyad ve E-posta alanlarını doldurun.");
      return;
    }
    setSubmitting(true);
    try {
      await submitQuote({
        data: {
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          phone: phone.trim(),
          product: `Otomatik Pencere Talebi (${totalCount} Adet / ${totalAreaM2.toFixed(2)} m²)`,
          message: formatSummaryText(),
        },
      });
      setSubmitted(true);
      toast.success("Pencere talebiniz başarıyla oluşturuldu!");
    } catch {
      toast.error("Talep gönderilemedi. Lütfen bilgilerinizi kontrol edip tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsappSend = () => {
    const msg = `${formatSummaryText()}${name ? `\n\nİletişim: ${name}${phone ? ` (${phone})` : ""}` : ""}`;
    const url = buildWhatsappUrl(language, msg, activeWa);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Otomatik Kolay Talep Sistemi"
        title="Alüminyum Pencere Talep Konfigüratörü"
        text="Pencere tipini, ölçülerini, yalıtım serisini ve rengini seçin; sistem metraj ve alanı otomatik hesaplasın, tek tıkla teklif veya WhatsApp talebi oluşturun."
      />

      <section className="container-x py-10 space-y-8">
        {submitted ? (
          <ScrollReveal>
            <div className="hilal-card-gold max-w-2xl mx-auto p-10 text-center space-y-4">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#005A32] text-[#F5C400] shadow-lg">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
                Pencere Talebiniz Otomatik Oluşturuldu!
              </h2>
              <p className="text-sm text-[#4C6256] max-w-md mx-auto">
                Toplam <strong>{totalCount} adet</strong> ({totalAreaM2.toFixed(2)} m²) pencere talebiniz teknik satış
                ekibimize iletildi. En kısa sürede fiyat teklifi ile dönüş yapılacaktır.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setItems([]);
                  }}
                  className="rounded-2xl bg-[#005A32] text-white font-bold px-6"
                >
                  Yeni Pencere Talebi Oluştur
                </Button>
                <Button
                  type="button"
                  onClick={handleWhatsappSend}
                  className="rounded-2xl bg-[#F5C400] text-[#00381E] font-extrabold px-6 hover:brightness-105"
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  WhatsApp&apos;tan da Gönder
                </Button>
              </div>
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* SOL: PENCERE KONFİGÜRATÖRÜ */}
            <div className="lg:col-span-7 space-y-6">
              {/* 1. Pencere Tipi */}
              <ScrollReveal>
                <div className="hilal-card p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-extrabold text-[#0D2218] flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#005A32] text-[#F5C400] text-xs font-black">
                        1
                      </span>
                      Pencere / Doğrama Tipini Seçin
                    </h2>
                    <Grid2X2 className="h-4 w-4 text-[#005A32]" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {WINDOW_TYPES.map((opt) => {
                      const active = winType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectType(opt)}
                          className={cn(
                            "text-left rounded-2xl p-3.5 border transition-all cursor-pointer",
                            active
                              ? "bg-[#005A32] text-white border-[#005A32] shadow-md -translate-y-0.5"
                              : "bg-white border-[#DCE7E0] hover:border-[#005A32]/40 hover:bg-[#F7FBF8]"
                          )}
                        >
                          <p className={cn("font-bold text-sm", active ? "text-[#F5C400]" : "text-[#0D2218]")}>
                            {opt.label}
                          </p>
                          <p className={cn("text-xs mt-0.5", active ? "text-[#CBE6D7]" : "text-[#546B5E]")}>
                            {opt.sub}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </ScrollReveal>

              {/* 2. Ölçü ve Adet */}
              <ScrollReveal delay={60}>
                <div className="hilal-card p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-extrabold text-[#0D2218] flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#005A32] text-[#F5C400] text-xs font-black">
                        2
                      </span>
                      Ölçü (mm) &amp; Adet Belirleyin
                    </h2>
                    <Ruler className="h-4 w-4 text-[#005A32]" />
                  </div>

                  {/* Hızlı Standart Ölçü Butonları */}
                  <div className="flex flex-wrap gap-2">
                    {QUICK_SIZES.map((sz) => {
                      const active = widthMm === sz.w && heightMm === sz.h;
                      return (
                        <button
                          key={sz.label}
                          type="button"
                          onClick={() => {
                            setWidthMm(sz.w);
                            setHeightMm(sz.h);
                          }}
                          className={cn(
                            "rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer",
                            active
                              ? "bg-[#F5C400] text-[#00381E] shadow-sm"
                              : "bg-[#EAF4EE] text-[#005A32] hover:bg-[#DCEEE3]"
                          )}
                        >
                          {sz.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="win-w" className="text-xs font-bold text-[#234131]">
                        Genişlik (mm)
                      </Label>
                      <Input
                        id="win-w"
                        type="number"
                        min={300}
                        max={6000}
                        step={50}
                        value={widthMm}
                        onChange={(e) => setWidthMm(Number(e.target.value))}
                        className="rounded-xl font-mono font-bold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="win-h" className="text-xs font-bold text-[#234131]">
                        Yükseklik (mm)
                      </Label>
                      <Input
                        id="win-h"
                        type="number"
                        min={300}
                        max={4000}
                        step={50}
                        value={heightMm}
                        onChange={(e) => setHeightMm(Number(e.target.value))}
                        className="rounded-xl font-mono font-bold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="win-qty" className="text-xs font-bold text-[#234131]">
                        Adet
                      </Label>
                      <Input
                        id="win-qty"
                        type="number"
                        min={1}
                        max={500}
                        value={qty}
                        onChange={(e) => setQty(Number(e.target.value))}
                        className="rounded-xl font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* 3. Seri, Cam & Renk */}
              <ScrollReveal delay={120}>
                <div className="hilal-card p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-extrabold text-[#0D2218] flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#005A32] text-[#F5C400] text-xs font-black">
                        3
                      </span>
                      Profil Serisi, Cam &amp; Renk
                    </h2>
                    <Layers className="h-4 w-4 text-[#005A32]" />
                  </div>

                  {/* Seri */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-[#234131]">Alüminyum Profil Serisi</Label>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {SERIES_OPTIONS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSeriesId(s.id)}
                          className={cn(
                            "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-bold border transition-all cursor-pointer",
                            seriesId === s.id
                              ? "border-[#005A32] bg-[#EAF4EE] text-[#00381E]"
                              : "border-[#DCE7E0] bg-white text-[#4C6256] hover:border-[#005A32]/40"
                          )}
                        >
                          <span>{s.label}</span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-[#005A32] border border-[#DCE7E0]">
                            {s.badge}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cam */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-[#234131]">Cam Tercihi</Label>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {GLASS_OPTIONS.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setGlassId(g.id)}
                          className={cn(
                            "rounded-xl px-3.5 py-2.5 text-left text-xs font-bold border transition-all cursor-pointer",
                            glassId === g.id
                              ? "border-[#005A32] bg-[#EAF4EE] text-[#00381E]"
                              : "border-[#DCE7E0] bg-white text-[#4C6256] hover:border-[#005A32]/40"
                          )}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Renk */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-[#234131]">Profil Rengi</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {COLOR_OPTIONS.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => setColorCode(c.code)}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl p-2.5 text-left border transition-all cursor-pointer",
                            colorCode === c.code
                              ? "border-2 border-[#005A32] bg-[#F5FAF7]"
                              : "border-[#DCE7E0] bg-white hover:border-[#005A32]/40"
                          )}
                        >
                          <span
                            className="h-7 w-7 shrink-0 rounded-lg border border-black/15 shadow-inner"
                            style={{ backgroundColor: c.hex }}
                          />
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] font-extrabold text-[#0D2218] truncate">{c.code}</p>
                            <p className="text-[11px] text-[#546B5E] truncate">{c.label}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button
                    type="button"
                    onClick={handleAddItem}
                    size="lg"
                    className="w-full h-12 rounded-2xl bg-gold-gradient text-[#00381E] font-extrabold shadow-gold hover:brightness-105 cursor-pointer"
                  >
                    <Plus className="mr-2 h-4.5 w-4.5 stroke-[2.5]" />
                    Bu Pencereyi Talep Listesine Ekle ({qty} Adet)
                  </Button>
                </div>
              </ScrollReveal>
            </div>

            {/* SAĞ: CANLI ÖNİZLEME, LİSTE & OTOMATİK GÖNDERİM */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <ScrollReveal direction="right">
                <div className="rounded-3xl bg-forest-card p-5 text-white shadow-xl border border-[#0E7A49]/40 space-y-4">
                  <WindowSvgPreview
                    type={winType}
                    widthMm={widthMm}
                    heightMm={heightMm}
                    frameHex={selectedColor.hex}
                  />

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-white/10 p-3">
                      <p className="text-[10px] uppercase font-mono text-[#A8D5BC]">Toplam Adet</p>
                      <p className="font-display text-xl font-black text-[#F5C400]">{totalCount}</p>
                    </div>
                    <div className="rounded-xl bg-white/10 p-3">
                      <p className="text-[10px] uppercase font-mono text-[#A8D5BC]">Toplam Alan</p>
                      <p className="font-display text-xl font-black text-white">{totalAreaM2.toFixed(1)} m²</p>
                    </div>
                    <div className="rounded-xl bg-white/10 p-3">
                      <p className="text-[10px] uppercase font-mono text-[#A8D5BC]">Tahmini Profil</p>
                      <p className="font-display text-xl font-black text-white">~{estProfileMeters.toFixed(0)} m</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Eklenen Pencereler Listesi */}
              <ScrollReveal direction="right" delay={60}>
                <div className="hilal-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-extrabold text-[#0D2218] flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-[#005A32]" />
                      Talep Listesi ({items.length > 0 ? items.length : 1} kalem)
                    </h3>
                    {items.length === 0 && (
                      <span className="text-[11px] font-semibold text-[#546B5E]">Anlık seçim otomatik dahil</span>
                    )}
                  </div>

                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {effectiveItems.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[#F5FAF7] border border-[#DCE7E0] p-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-[#0D2218] truncate">
                            {it.qty}× {it.typeLabel} ({it.widthMm}×{it.heightMm} mm)
                          </p>
                          <p className="text-[11px] text-[#546B5E] truncate">
                            {it.seriesLabel} · {it.colorCode} · {it.glassLabel}
                          </p>
                        </div>
                        {items.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(it.id)}
                            aria-label="Kaldır"
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              {/* Hızlı İletişim & Tek Tıkla Gönder */}
              <ScrollReveal direction="right" delay={120}>
                <form onSubmit={handleAutoSubmit} className="hilal-card p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-[#005A32]" />
                    <h3 className="font-display text-base font-extrabold text-[#0D2218]">
                      Hızlı Talep Gönderimi
                    </h3>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="req-name" className="text-xs font-bold text-[#234131]">
                        Ad Soyad *
                      </Label>
                      <Input
                        id="req-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Adınız Soyadınız"
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="req-phone" className="text-xs font-bold text-[#234131]">
                        Telefon *
                      </Label>
                      <Input
                        id="req-phone"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="05XX XXX XX XX"
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="req-email" className="text-xs font-bold text-[#234131]">
                        E-posta *
                      </Label>
                      <Input
                        id="req-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ornek@firma.com"
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="req-company" className="text-xs font-bold text-[#234131]">
                        Firma / Şehir
                      </Label>
                      <Input
                        id="req-company"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Firma adı veya il"
                        className="rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="req-notes" className="text-xs font-bold text-[#234131]">
                      Ek Not (Opsiyonel)
                    </Label>
                    <Textarea
                      id="req-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Montaj dahil mi, teslim tarihi vb."
                      className="rounded-xl"
                    />
                  </div>

                  <div className="grid gap-2.5 pt-1">
                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitting}
                      className="sheen-hover w-full h-12 rounded-2xl bg-forest-gradient text-white font-extrabold shadow-lg hover:brightness-110 cursor-pointer"
                    >
                      <Send className="mr-2 h-4 w-4 text-[#F5C400]" />
                      {submitting ? "Talep Oluşturuluyor..." : "Otomatik Pencere Talebi Oluştur"}
                    </Button>

                    <Button
                      type="button"
                      size="lg"
                      onClick={handleWhatsappSend}
                      className="w-full h-11 rounded-2xl bg-[#EAF4EE] text-[#005A32] hover:bg-[#DCEEE3] border border-[#005A32]/20 font-extrabold cursor-pointer"
                    >
                      <MessageCircle className="mr-2 h-4 w-4" />
                      WhatsApp ile Hızlı Gönder
                    </Button>
                  </div>
                </form>
              </ScrollReveal>
            </div>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
