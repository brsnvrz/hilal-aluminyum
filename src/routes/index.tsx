import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Layers,
  Smile,
  Truck,
  MessagesSquare,
  Warehouse,
  Calculator,
  BookOpen,
  FileText,
  Cpu,
  Globe2,
  CheckCircle2,
  Gauge,
  Users2,
  Building2,
  Award,
  ChevronRight,
  Phone,
  Sparkles,
  Newspaper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, COMPANY } from "@/components/site/SiteLayout";
import {
  ScrollReveal,
  AnimatedCounter,
  HilalOrbEmblem,
  LiveLmeTickerCard,
  RalSurfacePreviewer,
} from "@/components/site/MotionPrimitives";
import { getSectors, getPosts } from "@/lib/api.functions";
import { useLanguage } from "@/lib/i18n";
import hero from "@/assets/hero.jpg";
import yapiMimariImg from "@/assets/yapi-mimari.jpg";
import eloksalBoyaImg from "@/assets/eloksal-boya.jpg";
import cncYalitimImg from "@/assets/cnc-yalitim.jpg";
import standartProfilImg from "@/assets/standart-profil.jpg";

const sectorsQ = queryOptions({ queryKey: ["sectors"], queryFn: () => getSectors() });
const postsQ = queryOptions({ queryKey: ["posts"], queryFn: () => getPosts() });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hilal Alüminyum | Alüminyum Ekstrüzyon & Profil Tedarikçisi — İstanbul" },
      {
        name: "description",
        content:
          "1986'dan beri yıllık 25.000 ton ekstrüzyon kapasitesi, 9.000+ profil çeşidi, 250+ çalışan ve 5 kıtada 59 ülkeye ihracat ile alüminyum profil çözümleri.",
      },
      { property: "og:title", content: "Hilal Alüminyum | Alüminyum Ekstrüzyon & Profil Çözümleri" },
      {
        property: "og:description",
        content: "25.000 ton yıllık kapasite, 9.000+ profil çeşidi, 5 kıtada 59 ülkeye ihracat ve entegre üretim tesisleri.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(sectorsQ), context.queryClient.ensureQueryData(postsQ)]),
  component: Home,
});

// Pres Hatları ve Kapasite Dağılımı
const PRESS_CAPACITIES = [
  {
    name: "Pres Hattı 1",
    tonnage: "1.100 TON",
    billet: '5" (127 mm)',
    maxWidth: "140 mm",
    application: "Küçük kesitli aydınlatma, mobilya ve hassas endüstriyel profiller",
    alloy: "6060 / 6063",
  },
  {
    name: "Pres Hattı 2",
    tonnage: "1.450 TON",
    billet: '6" (152 mm)',
    maxWidth: "175 mm",
    application: "Standart kapı, pencere ve sürme mimari doğrama serileri",
    alloy: "6060 / 6063",
  },
  {
    name: "Pres Hattı 3",
    tonnage: "1.750 TON",
    billet: '7" (178 mm)',
    maxWidth: "210 mm",
    application: "Cephe giydirme, küpeşte sistemleri ve solar konstrüksiyon profilleri",
    alloy: "6063 / 6005A",
  },
  {
    name: "Pres Hattı 4",
    tonnage: "2.000 TON",
    billet: '7" (178 mm)',
    maxWidth: "240 mm",
    application: "Ağır sanayi, makine gövdeleri ve otomotiv alüminyum parçaları",
    alloy: "6082 / 6061",
  },
  {
    name: "Pres Hattı 5",
    tonnage: "2.200 TON",
    billet: '8" (203 mm)',
    maxWidth: "270 mm",
    application: "Güneş enerjisi (GES) taşıyıcıları ve endüstriyel soğutucu profiller",
    alloy: "6005A / 6082",
  },
  {
    name: "Pres Hattı 6",
    tonnage: "2.700 TON",
    billet: '9" (228 mm)',
    maxWidth: "320 mm",
    application: "Büyük kesitli vagon, raylı sistem ve yüksek mukavemetli taşıyıcı konstrüksiyon",
    alloy: "6082 / 6061",
  },
];

// 6000 Serisi Alaşım Tablosu
const ALLOY_MATRIX = [
  { temper: "F", desc: "Üretildiği Gibi (Ham Ekstrüzyon)", 6060: true, 6063: true, "6005A": true, 6082: true, 6061: true },
  { temper: "T4", desc: "Çözeltiye Alınmış & Doğal Yaşlandırılmış", 6060: true, 6063: true, "6005A": false, 6082: true, 6061: true },
  { temper: "T5", desc: "Pres Çıkışı Soğutulup Yapay Yaşlandırılmış", 6060: true, 6063: true, "6005A": true, 6082: true, 6061: true },
  { temper: "T6", desc: "Tam Yapay Yaşlandırılmış (Maksimum Mukavemet)", 6060: true, 6063: true, "6005A": true, 6082: true, 6061: true },
  { temper: "T66", desc: "Yüksek Mekanik Değerli Özel Isıl İşlem", 6060: true, 6063: true, "6005A": false, 6082: false, 6061: false },
  { temper: "T6510", desc: "Gerilimi Alınmış Haddelenmiş Profil", 6060: false, 6063: false, "6005A": false, 6082: true, 6061: false },
];

// Mekanik İşlemler (8 Operasyon)
const MECHANICAL_PROCESSES = [
  {
    id: "cnc",
    title: "CNC Profil İşleme",
    en: "CNC Machining",
    desc: "4 ve 5 eksenli CNC profil işleme merkezlerinde hassas frezeleme ve karmaşık kanal açımları.",
  },
  {
    id: "cutting",
    title: "Hassas Boy Kesim",
    en: "Precision Cutting",
    desc: "Otomatik açılı ve 90° çift kafa testerelerle projeye özel hassas boylama kesimleri.",
  },
  {
    id: "punching",
    title: "Delme & Zımbalama",
    en: "Punching",
    desc: "Eksantrik ve hidrolik pres kalıpları ile seri bağlantı delikleri ve montaj yuvaları açma.",
  },
  {
    id: "drilling",
    title: "Delik Açma & Havşa",
    en: "Drilling & Countersink",
    desc: "Çok milli delme tezgâhlarında montaj vidaları için hassas delik ve havşa açma.",
  },
  {
    id: "threading",
    title: "Kılavuz & Diş Açma",
    en: "Threading",
    desc: "Metrik ve inç vida standartlarında otomatik kılavuz çekme ve diş çekme işlemleri.",
  },
  {
    id: "thermal",
    title: "Isı Yalıtım Bariyeri",
    en: "Thermal Break",
    desc: "Yalıtımlı mimari kapı, pencere ve cephe profillerine poliamid ısı bariyeri montajı ve haddeleme.",
  },
  {
    id: "deburring",
    title: "Çapak Alma & Temizlik",
    en: "Deburring",
    desc: "Vibrasyonlu tamburlar ve fırçalama ünitelerinde pürüzsüz kenar ve talaşsız yüzey temizliği.",
  },
  {
    id: "assembling",
    title: "Montaj & Paketleme",
    en: "Assembly & Packing",
    desc: "Conta, köşe takozu, aksesuar montajı ve otomatik koruyucu bantlama ile sevke hazır paketleme.",
  },
];

function Home() {
  const { data: sectors } = useSuspenseQuery(sectorsQ);
  const { data: posts } = useSuspenseQuery(postsQ);
  const [activePressIdx, setActivePressIdx] = useState(2);
  const { t, language } = useLanguage();

  const facilities = [
    {
      title: t("fac.extTitle"),
      en: "Extrusion",
      desc: t("fac.extDesc"),
      image: standartProfilImg,
      link: "/profiller",
    },
    {
      title: t("fac.cncTitle"),
      en: "Machining & CNC",
      desc: t("fac.cncDesc"),
      image: cncYalitimImg,
      link: "/teklif-al",
    },
    {
      title: t("fac.anoTitle"),
      en: "Anodizing",
      desc: t("fac.anoDesc"),
      image: eloksalBoyaImg,
      link: "/sertifikalar",
    },
    {
      title: t("fac.powTitle"),
      en: "Powder Coating",
      desc: t("fac.powDesc"),
      image: yapiMimariImg,
      link: "/kataloglar",
    },
  ];

  const values = [
    { icon: BadgeCheck, t: t("val.v1t"), d: t("val.v1d") },
    { icon: Layers, t: t("val.v2t"), d: t("val.v2d") },
    { icon: Smile, t: t("val.v3t"), d: t("val.v3d") },
    { icon: Truck, t: t("val.v4t"), d: t("val.v4d") },
    { icon: MessagesSquare, t: t("val.v5t"), d: t("val.v5d") },
    { icon: Warehouse, t: t("val.v6t"), d: t("val.v6d") },
  ];

  const portalCards = [
    {
      to: "/teklif-al",
      icon: Sparkles,
      title: t("quick.quote"),
      sub: t("quick.quoteSub"),
      featured: true,
    },
    {
      to: "/kataloglar",
      icon: BookOpen,
      title: t("quick.catalogs"),
      sub: t("quick.catalogsSub"),
      featured: false,
    },
    {
      to: "/hesaplama",
      icon: Calculator,
      title: t("quick.calc"),
      sub: t("quick.calcSub"),
      featured: false,
    },
    {
      to: "/profiller",
      icon: Layers,
      title: t("nav.profiller"),
      sub: "Kutu, L, U, T, Lama & Mimari Seriler",
      featured: false,
    },
    {
      to: "/sertifikalar",
      icon: Award,
      title: t("quick.certs"),
      sub: t("quick.certsSub"),
      featured: false,
    },
    {
      to: "/iletisim",
      icon: Building2,
      title: t("nav.iletisim"),
      sub: "Kağıthane Merkez & Edirne OSB",
      featured: false,
    },
  ] as const;

  return (
    <SiteLayout>
      {/* ─── 1. APP-MATCHED DEEP FOREST GREEN HERO BANNER ─────────────────────── */}
      <section className="container-x pt-6 pb-6">
        <div className="relative overflow-hidden rounded-[28px] bg-forest-gradient text-white shadow-[0_24px_60px_-20px_rgba(0,56,30,0.58)] border border-[#0E7D4A]/45">
          {/* Blueprint grid + glowing ambient accents */}
          <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-30" />
          <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#F5C400]/16 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#10B981]/20 blur-3xl" />

          <div className="relative z-10 grid items-center gap-10 p-7 sm:p-10 lg:grid-cols-[1.2fr_0.95fr] lg:p-12">
            {/* Left Content */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F5C400] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#00381E] shadow-gold">
                <span className="flex h-2 w-2 rounded-full bg-[#005A32] animate-pulse" />
                <span>{t("hero.badge")}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-black leading-[1.06] tracking-tight text-white">
                {t("hero.title1")}{" "}
                <span className="text-[#F5C400] drop-shadow-[0_2px_18px_rgba(245,196,0,0.3)]">
                  {t("hero.title2")}
                </span>
              </h1>

              <p className="max-w-xl text-sm sm:text-base lg:text-lg text-[#CBE6D7] leading-relaxed">
                {t("hero.subtitle")}
              </p>

              {/* App-Style Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  asChild
                  size="lg"
                  className="sheen-hover rounded-2xl bg-gold-gradient text-[#00381E] hover:brightness-105 font-extrabold h-12 px-6 shadow-gold border-0 transition-transform active:scale-95"
                >
                  <Link to="/hesaplama">
                    <Calculator className="mr-2 h-4.5 w-4.5 stroke-[2.5]" />
                    Ağırlık &amp; Boy Hesapla
                  </Link>
                </Button>

                <Button
                  asChild
                  size="lg"
                  className="rounded-2xl bg-white/12 text-white hover:bg-white/20 border border-white/20 backdrop-blur font-bold h-12 px-5 transition-all"
                >
                  <Link to="/kataloglar">
                    <FileText className="mr-2 h-4 w-4 text-[#F5C400]" />
                    {t("hero.browseCatalogs")}
                  </Link>
                </Button>

                <Button
                  asChild
                  size="lg"
                  className="rounded-2xl bg-white/12 text-white hover:bg-white/20 border border-white/20 backdrop-blur font-bold h-12 px-5 transition-all"
                >
                  <Link to="/teklif-al">
                    {t("hero.getQuote")} <ArrowRight className="ml-1.5 h-4 w-4 text-[#F5C400]" />
                  </Link>
                </Button>
              </div>

              {/* Quality Trust Pills */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-white/12 text-xs font-semibold text-[#B9DFC9]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F5C400] shrink-0" />
                  QUALANOD Eloksal
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F5C400] shrink-0" />
                  QUALICOAT Toz Boya
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F5C400] shrink-0" />
                  ISO 9001 / CE Onaylı
                </span>
              </div>
            </div>

            {/* Right Visual: Glowing Hilal Gold Orb + Facility Showcase Card */}
            <div className="relative flex flex-col items-center gap-5">
              {/* Glowing Emblem floating above on desktop */}
              <div className="relative w-full overflow-hidden rounded-3xl border border-white/20 bg-[#002D18]/65 shadow-2xl backdrop-blur">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={hero}
                    alt="Hilal Alüminyum Ekstrüzyon ve Profil Stokları"
                    width={1920}
                    height={1088}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#002E19]/90 via-[#002E19]/25 to-transparent" />

                  {/* Floating Golden Hilal Emblem inside visual corner */}
                  <div className="absolute top-3 right-3 animate-hilal-float">
                    <HilalOrbEmblem size="sm" />
                  </div>

                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#F5C400]">
                        Kağıthane &amp; Edirne OSB Tesisleri
                      </p>
                      <p className="font-display text-sm sm:text-base font-extrabold text-white mt-0.5">
                        80.000 m² Açık · 30.000 m² Kapalı Tesis
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#F5C400] px-3 py-1 text-[11px] font-extrabold text-[#00381E] shadow">
                      {t("mfg.countriesLabel")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. ANLIK ALÜMİNYUM BORSASI (LME) & DÖVİZ KARTI ──────────────────── */}
      <section className="container-x pb-8">
        <ScrollReveal direction="up">
          <LiveLmeTickerCard />
        </ScrollReveal>
      </section>

      {/* ─── 3. KURUMSAL KPI KARTLARI (MOBILE APP STAT ROW) ───────────────────── */}
      <section className="container-x pb-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <ScrollReveal delay={0}>
            <div className="hilal-card p-5 flex items-center gap-4 h-full">
              <div className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-[#EAF4EE] text-[#005A32]">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
                  <AnimatedCounter end={40} suffix="+" />
                </p>
                <p className="text-xs font-semibold text-[#546B5E] mt-0.5">Yıllık Tecrübe</p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={70}>
            <div className="hilal-card-gold p-5 flex items-center gap-4 h-full">
              <div className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-[#F5C400] text-[#00381E] shadow-sm">
                <Globe2 className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
                  <AnimatedCounter end={59} suffix="+" />
                </p>
                <p className="text-xs font-semibold text-[#546B5E] mt-0.5">{t("mfg.countries")}</p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={140}>
            <div className="hilal-card p-5 flex items-center gap-4 h-full">
              <div className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-[#EAF4EE] text-[#005A32]">
                <Layers className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
                  <AnimatedCounter end={9000} suffix="+" />
                </p>
                <p className="text-xs font-semibold text-[#546B5E] mt-0.5">{t("mfg.profilesLabel")}</p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={210}>
            <div className="hilal-card-gold p-5 flex items-center gap-4 h-full">
              <div className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-[#F5C400] text-[#00381E] shadow-sm">
                <Users2 className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
                  <AnimatedCounter end={250} suffix="+" />
                </p>
                <p className="text-xs font-semibold text-[#546B5E] mt-0.5">{t("mfg.employeesLabel")}</p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ─── 4. HIZLI ERİŞİM PORTALI (APP PORTAL GRID) ───────────────────────── */}
      <section className="container-x pb-14">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="eyebrow">hilal.com.tr Dijital Portal</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
                Hızlı Erişim Portalı
              </h2>
            </div>
            <Link
              to="/profiller"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#005A32] hover:underline"
            >
              Tüm Sistemler <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {portalCards.map((item, idx) => (
            <ScrollReveal key={item.to} delay={idx * 55}>
              <Link
                to={item.to}
                className={
                  item.featured
                    ? "sheen-hover group flex items-center gap-4 rounded-2xl bg-gold-gradient p-5 text-[#00381E] shadow-gold transition-all hover:-translate-y-1"
                    : "hilal-card group flex items-center gap-4 p-5"
                }
              >
                <span
                  className={
                    item.featured
                      ? "grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#00381E] text-[#F5C400] shadow"
                      : "grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#EAF4EE] text-[#005A32] group-hover:bg-[#005A32] group-hover:text-[#F5C400] transition-colors"
                  }
                >
                  <item.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base font-extrabold truncate">{item.title}</p>
                  <p
                    className={
                      item.featured
                        ? "text-xs font-medium text-[#00381E]/80 truncate mt-0.5"
                        : "text-xs text-[#546B5E] truncate mt-0.5"
                    }
                  >
                    {item.sub}
                  </p>
                </div>
                <ChevronRight
                  className={
                    item.featured
                      ? "h-5 w-5 shrink-0 text-[#00381E] group-hover:translate-x-1 transition-transform"
                      : "h-5 w-5 shrink-0 text-[#86A193] group-hover:text-[#005A32] group-hover:translate-x-1 transition-all"
                  }
                />
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ─── 5. İNTERAKTİF RAL, ELOKSAL & AHŞAP DESEN KARTELASI ──────────────── */}
      <section className="py-14 bg-white border-y border-[#DCE7E0]">
        <div className="container-x">
          <ScrollReveal>
            <RalSurfacePreviewer />
          </ScrollReveal>
        </div>
      </section>

      {/* ─── 6. EKSTRÜZYON PRES HATLARIMIZ ────────────────────────────────────── */}
      <section className="py-16 bg-mint-dots border-b border-[#DCE7E0]">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            {/* Sol: Dairesel Görsel + Altın Çerçeve */}
            <ScrollReveal direction="left" className="lg:col-span-5 flex justify-center">
              <div className="relative w-72 h-72 sm:w-84 sm:h-84 rounded-full p-2.5 bg-white border-2 border-[#005A32]/25 shadow-2xl">
                <div className="w-full h-full rounded-full overflow-hidden relative group">
                  <img
                    src={standartProfilImg}
                    alt="Alüminyum Ekstrüzyon Presi ve Kalıp"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.src = hero;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#00381E]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-6 inset-x-0 text-center px-4 text-white">
                    <p className="text-[11px] uppercase font-mono tracking-widest text-[#F5C400] font-bold">
                      Yüksek Basınçlı Ekstrüzyon
                    </p>
                    <p className="text-base font-extrabold mt-0.5">Hassas Kalıp Teknolojisi</p>
                  </div>
                </div>

                <div className="absolute -bottom-2 -right-2 rounded-2xl bg-forest-gradient border-2 border-[#F5C400] px-4 py-2.5 shadow-xl text-white">
                  <p className="text-[10px] font-mono font-bold uppercase text-[#F5C400]">Yıllık Kapasite</p>
                  <p className="text-lg font-black tabular-nums">
                    <AnimatedCounter end={25000} suffix=" Ton" />
                  </p>
                </div>
              </div>
            </ScrollReveal>

            {/* Sağ: Pres Hatları Seçici */}
            <ScrollReveal direction="right" className="lg:col-span-7 space-y-5">
              <div>
                <p className="eyebrow">{t("how.title")}</p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
                  {t("how.machinery")}
                </h2>
                <p className="mt-2.5 text-sm text-[#4C6256] leading-relaxed">{t("how.desc")}</p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#005A32] flex items-center gap-1.5">
                  <Gauge className="h-4 w-4" /> {t("how.force")} &amp; Tonaj Dağılımı:
                </p>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {PRESS_CAPACITIES.map((press, i) => {
                    const active = activePressIdx === i;
                    return (
                      <button
                        key={press.name}
                        type="button"
                        onClick={() => setActivePressIdx(i)}
                        className={`text-left cursor-pointer rounded-2xl p-3.5 border transition-all ${
                          active
                            ? "bg-[#005A32] text-white border-[#005A32] shadow-lg -translate-y-0.5"
                            : "bg-white border-[#DCE7E0] hover:border-[#005A32]/40 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-bold text-sm ${active ? "text-white" : "text-[#0D2218]"}`}>
                            {press.name}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-black font-mono ${
                              active ? "bg-[#F5C400] text-[#00381E]" : "bg-[#EAF4EE] text-[#005A32]"
                            }`}
                          >
                            {press.tonnage}
                          </span>
                        </div>
                        <p className={`text-xs mt-1 line-clamp-1 ${active ? "text-[#C7E5D4]" : "text-[#546B5E]"}`}>
                          {press.application}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Seçili Pres Bilgi Kartı */}
                {(() => {
                  const activePress = PRESS_CAPACITIES[activePressIdx] ?? PRESS_CAPACITIES[0]!;
                  return (
                    <div className="rounded-2xl border-2 border-[#F5C400]/65 bg-white p-5 shadow-card">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAF2EC] pb-3 mb-3">
                        <span className="font-display font-extrabold text-sm text-[#0D2218]">
                          {activePress.name} — {activePress.tonnage} Pres Hattı
                        </span>
                        <span className="text-xs bg-[#FFF7D6] text-[#00381E] border border-[#F5C400]/50 px-3 py-0.5 rounded-full font-bold">
                          Alaşım: {activePress.alloy}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                        <div>
                          <span className="text-[#546B5E] block">Kütük (Billet) Çapı:</span>
                          <strong className="text-[#0D2218] font-bold text-sm">{activePress.billet}</strong>
                        </div>
                        <div>
                          <span className="text-[#546B5E] block">Maksimum Profil Genişliği:</span>
                          <strong className="text-[#0D2218] font-bold text-sm">{activePress.maxWidth}</strong>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <span className="text-[#546B5E] block">Kullanım Alanı:</span>
                          <span className="text-[#0D2218] font-semibold">{activePress.application}</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ─── 7. ALAŞIM TABLOSU & MEKANİK İŞLEMLER ────────────────────────────── */}
      <section className="py-16 bg-white border-b border-[#DCE7E0]">
        <div className="container-x space-y-10">
          <ScrollReveal className="max-w-3xl space-y-2">
            <p className="eyebrow">{t("offer.title")}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#0D2218]">{t("offer.sub")}</h2>
            <p className="text-sm text-[#4C6256] leading-relaxed">{t("offer.desc")}</p>
          </ScrollReveal>

          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* 6000 Serisi Alaşım Tablosu */}
            <ScrollReveal direction="left" className="lg:col-span-6 space-y-3">
              <h3 className="font-bold text-sm text-[#0D2218] flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#EAF4EE] text-[#005A32]">
                  <Layers className="h-4 w-4" />
                </span>
                {t("offer.alloys")}
              </h3>

              <div className="overflow-x-auto rounded-2xl border border-[#DCE7E0] bg-white shadow-card">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#005A32] text-white uppercase tracking-wider font-mono text-[10px]">
                    <tr>
                      <th className="px-3.5 py-3">Termik / Sertlik</th>
                      <th className="px-2.5 py-3 text-center">6060</th>
                      <th className="px-2.5 py-3 text-center">6063</th>
                      <th className="px-2.5 py-3 text-center">6005A</th>
                      <th className="px-2.5 py-3 text-center">6082</th>
                      <th className="px-2.5 py-3 text-center">6061</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAF2EC] text-[#234131]">
                    {ALLOY_MATRIX.map((row) => (
                      <tr key={row.temper} className="hover:bg-[#F5FAF7] transition-colors">
                        <td className="px-3.5 py-2.5 font-mono font-bold text-[#0D2218]">
                          <span className="rounded bg-[#FFF7D6] px-1.5 py-0.5 text-[#00381E]">{row.temper}</span>
                          <span className="font-sans font-normal text-[11px] text-[#546B5E] hidden sm:inline ml-2">
                            {row.desc}
                          </span>
                        </td>
                        {([6060, 6063, "6005A", 6082, 6061] as const).map((col) => (
                          <td key={col} className="px-2.5 py-2.5 text-center">
                            {row[col] ? (
                              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            ) : (
                              <span className="text-[#C8D8CE]">—</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ScrollReveal>

            {/* 8 Mekanik İşlem Operasyonu Grid */}
            <ScrollReveal direction="right" className="lg:col-span-6 space-y-3">
              <h3 className="font-bold text-sm text-[#0D2218] flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#FFF7D6] text-[#00381E]">
                  <Cpu className="h-4 w-4" />
                </span>
                {t("offer.machining")}
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {MECHANICAL_PROCESSES.map((proc) => (
                  <div key={proc.id} className="hilal-card p-3.5">
                    <span className="text-[10px] font-mono uppercase font-bold text-[#005A32] block truncate">
                      {proc.en}
                    </span>
                    <p className="font-bold text-xs sm:text-sm text-[#0D2218] mt-0.5 truncate">{proc.title}</p>
                    <p className="text-[11px] text-[#546B5E] mt-1 line-clamp-2 leading-snug">{proc.desc}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ─── 8. 4 ENTEGRE ÜRETİM SÜRECİ ──────────────────────────────────────── */}
      <section className="py-16 bg-background border-b border-[#DCE7E0]">
        <div className="container-x space-y-10">
          <ScrollReveal className="text-center max-w-2xl mx-auto space-y-2">
            <p className="eyebrow">{t("fac.badge")}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#0D2218]">{t("fac.title")}</h2>
            <p className="text-xs sm:text-sm text-[#4C6256]">{t("fac.subtitle")}</p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {facilities.map((facility, index) => {
              const isImageFirst = index === 0 || index === 1;
              return (
                <ScrollReveal key={facility.title} delay={index * 75}>
                  <div className="hilal-card overflow-hidden flex flex-col sm:flex-row group h-full">
                    <div
                      className={`sm:w-1/2 overflow-hidden aspect-[4/3] sm:aspect-auto ${
                        isImageFirst ? "order-1" : "order-1 sm:order-2"
                      }`}
                    >
                      <img
                        src={facility.image}
                        alt={facility.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.src = hero;
                        }}
                      />
                    </div>

                    <div
                      className={`sm:w-1/2 p-6 flex flex-col justify-between ${
                        isImageFirst ? "order-2" : "order-2 sm:order-1"
                      }`}
                    >
                      <div className="space-y-2.5">
                        <span className="inline-block rounded-full bg-[#EAF4EE] px-3 py-0.5 font-mono text-[10px] uppercase font-extrabold text-[#005A32]">
                          {facility.en}
                        </span>
                        <h3 className="font-display font-extrabold text-lg text-[#0D2218] leading-snug">
                          {facility.title}
                        </h3>
                        <p className="text-xs text-[#4C6256] leading-relaxed">{facility.desc}</p>
                      </div>

                      <div className="pt-4 mt-3 border-t border-[#EAF2EC]">
                        <Link
                          to={facility.link}
                          className="inline-flex items-center text-xs font-extrabold text-[#005A32] hover:text-[#00381E] transition-colors group/link"
                        >
                          <span>{t("fac.readMore")}</span>
                          <ArrowRight className="ml-1.5 h-3.5 w-3.5 group-hover/link:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 9. ÖNE ÇIKAN SİSTEMLER / SEKTÖRLER (APP SYSTEM CARDS) ───────────── */}
      <section className="container-x py-16">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{t("sec.badge")}</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0D2218]">{t("sec.title")}</h2>
              <p className="text-sm text-[#4C6256] mt-1">{t("sec.subtitle")}</p>
            </div>
            <Link to="/profiller" className="inline-flex items-center gap-1 text-sm font-extrabold text-[#005A32] hover:underline">
              {t("nav.profiller")} <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s, i) => (
            <ScrollReveal key={s.id} delay={i * 60}>
              <Link
                to="/sektorler/$slug"
                params={{ slug: s.slug }}
                className="hilal-card group flex flex-col overflow-hidden h-full"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={s.image_url}
                    alt={s.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.src = hero;
                    }}
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-[#005A32]/90 backdrop-blur px-3 py-1 font-mono text-[11px] font-extrabold text-[#F5C400]">
                    SERİ 0{i + 1}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#0D2218] group-hover:text-[#005A32] transition-colors">
                      {s.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4C6256] line-clamp-2 leading-relaxed">{s.summary}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#EAF2EC] flex items-center justify-between text-xs font-bold text-[#005A32]">
                    <span className="rounded-md bg-[#EAF4EE] px-2 py-0.5 text-[11px]">Detay &amp; Teklif</span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      İncele <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ─── 10. KURUMSAL DEĞERLER ────────────────────────────────────────────── */}
      <section className="bg-white py-16 border-y border-[#DCE7E0]">
        <div className="container-x">
          <ScrollReveal className="text-center max-w-xl mx-auto mb-10">
            <p className="eyebrow">{t("val.badge")}</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0D2218]">{t("val.title")}</h2>
          </ScrollReveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, idx) => (
              <ScrollReveal key={v.t} delay={idx * 50}>
                <div className="hilal-card p-5 flex items-start gap-4 h-full">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#005A32] text-[#F5C400] shadow-sm">
                    <v.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display font-extrabold text-sm text-[#0D2218]">{v.t}</h3>
                    <p className="mt-1 text-xs text-[#4C6256] leading-relaxed">{v.d}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 11. GÜNCEL HABERLER (APP CANLI RSS STYLE) ───────────────────────── */}
      <section className="container-x py-16">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow flex items-center gap-1.5">
                <Newspaper className="h-3.5 w-3.5" /> hilal.com.tr&apos;den Güncel Haberler
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
                Hilal&apos;den Güncel Gelişmeler
              </h2>
            </div>
            <Link to="/haberler" className="inline-flex items-center gap-1 text-sm font-extrabold text-[#005A32] hover:underline">
              Tümü <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {posts.slice(0, 4).map((p, idx) => (
            <ScrollReveal key={p.id} delay={idx * 65}>
              <Link
                to="/haberler/$slug"
                params={{ slug: p.slug }}
                className="hilal-card group grid gap-4 sm:grid-cols-[170px_1fr] overflow-hidden p-3.5 h-full"
              >
                <div className="overflow-hidden rounded-xl">
                  <img
                    src={p.image_url}
                    alt={p.title}
                    loading="lazy"
                    className="aspect-video sm:aspect-square h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.src = hero;
                    }}
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-extrabold text-[#C28E00]">
                      {new Date(p.published_at).toLocaleDateString(
                        language === "tr"
                          ? "tr-TR"
                          : language === "de"
                          ? "de-DE"
                          : language === "ru"
                          ? "ru-RU"
                          : language === "fa"
                          ? "fa-IR"
                          : "en-US"
                      )}
                    </span>
                    <span className="rounded-full bg-[#EAF4EE] px-2 py-0.5 text-[10px] font-extrabold text-[#005A32]">
                      CANLI
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-extrabold text-[#0D2218] group-hover:text-[#005A32] transition-colors leading-snug">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#4C6256] line-clamp-2 leading-relaxed">{p.excerpt}</p>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ─── 12. ÇAĞRI VE İLETİŞİM BANNERI ───────────────────────────────────── */}
      <section className="container-x pb-16">
        <ScrollReveal direction="scale">
          <div className="relative overflow-hidden rounded-3xl bg-forest-gradient p-8 sm:p-12 text-white shadow-2xl border border-[#0E7D4A]/45">
            <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-25" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <span className="pill-yellow text-[11px] uppercase">Hızlı Teklif &amp; Mühendislik</span>
                <h2 className="mt-3 font-display text-2xl sm:text-3xl font-black tracking-tight">{t("cta.title")}</h2>
                <p className="mt-2 max-w-xl text-[#CBE6D7] text-xs sm:text-sm leading-relaxed">{t("cta.subtitle")}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="sheen-hover rounded-2xl bg-gold-gradient text-[#00381E] hover:brightness-105 font-extrabold h-12 px-6 shadow-gold"
                >
                  <Link to="/teklif-al">
                    {t("cta.quote")} <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  className="rounded-2xl border border-white/25 bg-white/10 text-white hover:bg-white/20 backdrop-blur font-bold h-12 px-5"
                >
                  <a href={COMPANY.phoneHref} className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[#F5C400]" />
                    {COMPANY.phone}
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </SiteLayout>
  );
}
