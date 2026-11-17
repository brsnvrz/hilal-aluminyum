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
  Factory,
  Cpu,
  Globe2,
  CheckCircle2,
  Gauge,
  Sparkles,
  Users2,
  Building,
  Trophy,
  FolderCheck,
  Grid,
  Paintbrush,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, COMPANY } from "@/components/site/SiteLayout";
import { getSectors, getPosts } from "@/lib/api.functions";
import { useLanguage } from "@/lib/i18n";
import hero from "@/assets/hero.jpg";
import yapiMimariImg from "@/assets/yapi-mimari.jpg";
import eloksalBoyaImg from "@/assets/eloksal-boya.jpg";
import cncYalitimImg from "@/assets/cnc-yalitim.jpg";
import solarSistemImg from "@/assets/solar-sistem.jpg";
import standartProfilImg from "@/assets/standart-profil.jpg";
import rayliSistemlerImg from "@/assets/rayli-sistemler.jpg";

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
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(sectorsQ), context.queryClient.ensureQueryData(postsQ)]),
  component: Home,
});

// Hilal Alüminyum Kurumsal Değerler (hilal.com.tr)
const VALUES = [
  { icon: BadgeCheck, t: "Kaliteli Ürün Prensibi", d: "Tüm süreçlerde ISO 9001, CE, QUALANOD ve QUALICOAT standartlarına tam uyum." },
  { icon: Layers, t: "Geniş Ürün Yelpazesi", d: "9.000'den fazla standart, mimari ve projeye özel kalıp seçeneği." },
  { icon: Smile, t: "Müşteri Memnuniyeti", d: "1986'dan bu yana satış öncesi mühendislik ve satış sonrası güçlü teknik destek." },
  { icon: Truck, t: "Zamanında Teslimat", d: "Geniş stok kapasitesi ve entegre lojistik ağı ile aksamayan tedarik zinciri." },
  { icon: MessagesSquare, t: "Ücretsiz Danışmanlık", d: "Teknik çizim, kalıp tasarımı, alaşım ve yüzey işlemi danışmanlığı." },
  { icon: Warehouse, t: "Geniş Stok Kapasitesi", d: "Kağıthane 9 katlı merkez binamız ve Edirne OSB fabrikamızdaki zengin profil stoku." },
];

// Pres Hatları ve Kapasite Dağılımı (hilal.com.tr)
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

// 6000 Serisi Alaşım Tablosu (Alüminyum + Magnezyum + Silisyum)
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
      icon: (
        <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 4h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zm-12 6h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zm-12 6h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4z" />
        </svg>
      ),
    },
    {
      title: t("fac.cncTitle"),
      en: "Machining & CNC",
      desc: t("fac.cncDesc"),
      image: cncYalitimImg,
      link: "/teklif-al",
      icon: (
        <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="5" r="2.5" />
          <circle cx="12" cy="12" r="2.5" />
          <circle cx="12" cy="19" r="2.5" />
        </svg>
      ),
    },
    {
      title: t("fac.anoTitle"),
      en: "Anodizing",
      desc: t("fac.anoDesc"),
      image: eloksalBoyaImg,
      link: "/sertifikalar",
      icon: (
        <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
        </svg>
      ),
    },
    {
      title: t("fac.powTitle"),
      en: "Powder Coating",
      desc: t("fac.powDesc"),
      image: yapiMimariImg,
      link: "/kataloglar",
      icon: (
        <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 3v18h2V3H3zm6 0v18h2V3H9zm6 0v18h2V3h-2zm6 0v18h2V3h-2z" />
        </svg>
      ),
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

  const quickLinks = [
    { to: "/kataloglar", icon: BookOpen, t: t("quick.catalogs"), d: t("quick.catalogsSub") },
    { to: "/hesaplama", icon: Calculator, t: t("quick.calc"), d: t("quick.calcSub") },
    { to: "/sertifikalar", icon: FileText, t: t("quick.certs"), d: t("quick.certsSub") },
    { to: "/teklif-al", icon: Users2, t: t("quick.quote"), d: t("quick.quoteSub") },
  ];

  return (
    <SiteLayout>
      {/* ─── 1. HERO BÖLÜMÜ (LITE & KURUMSAL) ─────────────────────────────────── */}
      <section className="container-x grid items-center gap-10 py-12 md:py-18 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-slate-800 border border-slate-200">
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span>{t("hero.badge")}</span>
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.08] text-slate-900 sm:text-5xl md:text-6xl tracking-tight">
            {t("hero.title1")} <span className="text-primary">{t("hero.title2")}</span>
          </h1>

          <p className="max-w-xl text-base sm:text-lg text-slate-600 leading-relaxed">
            {t("hero.subtitle")}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button asChild size="lg" className="shadow-sm hover:shadow-md transition-all font-semibold">
              <Link to="/teklif-al">
                {t("hero.getQuote")} <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-slate-300 text-slate-800 bg-white hover:bg-slate-50">
              <Link to="/kataloglar">
                <FileText className="mr-1.5 h-4 w-4 text-primary" /> {t("hero.browseCatalogs")}
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="text-slate-700 hover:text-primary">
              <a href={COMPANY.phoneHref}>
                {t("hero.callNow")}
              </a>
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
              <span>QUALANOD Eloksal</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
              <span>QUALICOAT Toz Boya</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
              <span>ISO 9001 / CE Onaylı</span>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <img
              src={hero}
              alt="Hilal Alüminyum Ekstrüzyon ve Profil Stokları"
              width={1920}
              height={1088}
              className="aspect-[4/3] sm:aspect-[5/4] w-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="border-t border-slate-100 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-primary">Kağıthane & Edirne OSB Tesisleri</p>
                  <p className="font-bold text-slate-900 text-base mt-0.5">80.000 m² Açık · 30.000 m² Kapalı Tesis</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {t("mfg.countriesLabel")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. HIZLI ERİŞİM KISAYOLLARI (LITE) ──────────────────────────────── */}
      <section className="border-y border-slate-200 bg-slate-50/70">
        <div className="container-x grid grid-cols-2 md:grid-cols-4">
          {quickLinks.map((item) => (
            <Link
              key={item.t}
              to={item.to}
              className="group border-r border-slate-200 p-5 last:border-r-0 hover:bg-white transition-all"
            >
              <div className="flex items-center gap-2.5">
                <item.icon className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
                <span className="font-bold text-sm text-slate-900">{item.t}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1 ml-7">{item.d}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── 3. MANUFACTURE & KURUMSAL GÜÇ (Fotoğraf 2 İlhamı) ────────────────── */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">
              {t("mfg.title")}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t("mfg.subtitle")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 rounded-2xl bg-slate-50 border border-slate-200 p-8 sm:p-10 shadow-2xs divide-y md:divide-y-0 md:divide-x divide-slate-200">
            {/* Stat 1: Profile Types 9000+ */}
            <div className="flex flex-col items-center text-center p-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-slate-200 shadow-2xs mb-4 text-slate-800">
                <svg className="h-8 w-8 text-slate-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a10 10 0 1 0 10 10" />
                  <path d="M12 6a6 6 0 1 0 6 6" />
                  <path d="M12 10a2 2 0 1 0 2 2" />
                  <path d="M12 2v4" />
                  <path d="M12 18v4" />
                  <path d="M6 12H2" />
                  <path d="M22 12h-4" />
                </svg>
              </div>
              <p className="font-display text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                {t("mfg.profiles")}
              </p>
              <p className="mt-1 font-bold text-sm text-slate-800">{t("mfg.profilesLabel")}</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                {t("mfg.profilesSub")}
              </p>
            </div>

            {/* Stat 2: Employees 250+ (Kadın ve Erkek Logolu) */}
            <div className="flex flex-col items-center text-center p-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-slate-200 shadow-2xs mb-4 text-slate-800">
                <div className="flex items-center justify-center -space-x-1.5">
                  <svg className="h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="7" r="3.5" />
                    <path d="M6 21v-2.5a5.5 5.5 0 0 1 11 0V21" />
                    <path d="M8.5 11.5c1 1.5 2 2 3.5 2s2.5-.5 3.5-2" />
                  </svg>
                  <svg className="h-8 w-8 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="7" r="3.5" />
                    <path d="M5 21v-2a6 6 0 0 1 12 0v2" />
                  </svg>
                </div>
              </div>
              <p className="font-display text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                {t("mfg.employees")}
              </p>
              <p className="mt-1 font-bold text-sm text-slate-800">{t("mfg.employeesLabel")}</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                {t("mfg.employeesSub")}
              </p>
            </div>

            {/* Stat 3: 59 Countries in 5 Continents */}
            <div className="flex flex-col items-center text-center p-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-slate-200 shadow-2xs mb-4 text-slate-800">
                <svg className="h-8 w-8 text-slate-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 15l-3.5 2 1-4-3-3 4-.5L12 6l1.5 3.5 4 .5-3 3 1 4z" />
                  <path d="M4.5 9.5c-.8 2.5-.3 5.3 1.5 7.5" />
                  <path d="M19.5 9.5c.8 2.5.3 5.3-1.5 7.5" />
                  <path d="M8 21h8" />
                </svg>
              </div>
              <p className="font-display text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                59
              </p>
              <p className="mt-1 font-bold text-sm text-slate-800">{t("mfg.countries")}</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                {t("mfg.countriesSub")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. HOW WE DO · EKSTRÜZYON PRES HATLARIMIZ (LITE) ────────────────── */}
      <section className="py-16 bg-slate-50/60 border-b border-slate-200">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            {/* Sol: Dairesel Görsel */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-72 h-72 sm:w-84 sm:h-84 rounded-full p-2.5 bg-white border-2 border-slate-300 shadow-lg">
                <div className="w-full h-full rounded-full overflow-hidden relative group">
                  <img
                    src={standartProfilImg}
                    alt="Alüminyum Ekstrüzyon Presi ve Kalıp"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.src = hero;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
                  <div className="absolute bottom-6 inset-x-0 text-center px-4 text-white">
                    <p className="text-xs uppercase font-mono tracking-widest text-brand-yellow">Yüksek Basınçlı Ekstrüzyon</p>
                    <p className="text-base font-bold mt-0.5">Hassas Kalıp Teknolojisi</p>
                  </div>
                </div>

                <div className="absolute -bottom-2 -right-2 rounded-xl bg-white border border-slate-200 px-3.5 py-2 shadow-md">
                  <p className="text-xs font-mono font-bold text-primary">Yıllık Kapasite</p>
                  <p className="text-lg font-black text-slate-900">25.000 Ton</p>
                </div>
              </div>
            </div>

            {/* Sağ: Bilgi & Pres Hatları */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">
                  {t("how.title")}
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {t("how.machinery")}
                </h2>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {t("how.desc")}
                </p>
              </div>

              {/* Pres Hatları Seçim ve Karşılaştırma */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Gauge className="h-4 w-4 text-primary" /> {t("how.force")} & Tonaj Dağılımı:
                </p>

                <div className="grid gap-2 sm:grid-cols-2">
                  {PRESS_CAPACITIES.map((press, i) => {
                    const active = activePressIdx === i;
                    return (
                      <div
                        key={press.name}
                        onClick={() => setActivePressIdx(i)}
                        className={`cursor-pointer rounded-lg p-3 border transition-all ${
                          active
                            ? "bg-white border-primary shadow-sm ring-1 ring-primary/20"
                            : "bg-white/80 border-slate-200 hover:border-slate-300 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-slate-900">{press.name}</span>
                          <span className="rounded bg-primary/10 text-primary px-2 py-0.5 text-xs font-black font-mono">
                            {press.tonnage}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-1">{press.application}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Seçili Pres Bilgi Kartı */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2.5">
                    <span className="font-bold text-sm text-slate-900">
                      {PRESS_CAPACITIES[activePressIdx].name} — {PRESS_CAPACITIES[activePressIdx].tonnage} Pres Hattı
                    </span>
                    <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-medium">
                      Alaşım: {PRESS_CAPACITIES[activePressIdx].alloy}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Kütük (Billet) Çapı:</span>
                      <strong className="text-slate-800 font-semibold">{PRESS_CAPACITIES[activePressIdx].billet}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Maksimum Profil Genişliği:</span>
                      <strong className="text-slate-800 font-semibold">{PRESS_CAPACITIES[activePressIdx].maxWidth}</strong>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <span className="text-slate-500 block">Kullanım Alanı:</span>
                      <span className="text-slate-800 font-medium">{PRESS_CAPACITIES[activePressIdx].application}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 5. WE OFFER · ALAŞIM TABLOSU & MEKANİK İŞLEMLER (LITE) ─────────── */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="container-x space-y-10">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">
              {t("offer.title")}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t("offer.sub")}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t("offer.desc")}
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* 6000 Serisi Alaşım Tablosu */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-primary" />
                  {t("offer.alloys")}
                </h3>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider font-mono text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5">Termik / Sertlik</th>
                      <th className="px-3 py-2.5 text-center">6060<br/><span className="text-[9px] text-slate-500 lowercase">AlMgSi0,5</span></th>
                      <th className="px-3 py-2.5 text-center">6063<br/><span className="text-[9px] text-slate-500 lowercase">AlMg0,7Si</span></th>
                      <th className="px-3 py-2.5 text-center">6005A<br/><span className="text-[9px] text-slate-500 lowercase">AlSiMgA</span></th>
                      <th className="px-3 py-2.5 text-center">6082<br/><span className="text-[9px] text-slate-500 lowercase">AlSi1MgMn</span></th>
                      <th className="px-3 py-2.5 text-center">6061<br/><span className="text-[9px] text-slate-500 lowercase">AlMg1SiCu</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {ALLOY_MATRIX.map((row) => (
                      <tr key={row.temper} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-3 py-2 font-mono font-bold text-slate-900">
                          {row.temper} <span className="font-normal text-[11px] text-slate-500 hidden sm:inline">- {row.desc}</span>
                        </td>
                        <td className="px-3 py-2 text-center">
                          {row[6060] ? <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" /> : <span className="text-slate-300">-</span>}
                        </td>
                        <td className="px-3 py-2 text-center">
                          {row[6063] ? <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" /> : <span className="text-slate-300">-</span>}
                        </td>
                        <td className="px-3 py-2 text-center">
                          {row["6005A"] ? <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" /> : <span className="text-slate-300">-</span>}
                        </td>
                        <td className="px-3 py-2 text-center">
                          {row[6082] ? <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" /> : <span className="text-slate-300">-</span>}
                        </td>
                        <td className="px-3 py-2 text-center">
                          {row[6061] ? <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" /> : <span className="text-slate-300">-</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 8 Mekanik İşlem Operasyonu Grid */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <Cpu className="h-4 w-4 text-primary" />
                  {t("offer.machining")}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {MECHANICAL_PROCESSES.map((proc) => (
                  <div
                    key={proc.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 hover:bg-white hover:border-primary/40 hover:shadow-xs transition-all"
                  >
                    <span className="text-[10px] font-mono uppercase font-bold text-primary block truncate">
                      {proc.en}
                    </span>
                    <p className="font-bold text-xs text-slate-900 mt-0.5 truncate">{proc.title}</p>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-tight">
                      {proc.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6. 4 ENTEGRE ÜRETİM SÜRECİ (Fotoğraf 1 İlhamı - Casthouse OLMADAN) ─ */}
      <section className="py-16 bg-slate-50/50 border-b border-slate-200">
        <div className="container-x space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">
              {t("fac.badge")}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t("fac.title")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {t("fac.subtitle")}
            </p>
          </div>

          {/* 4'lü Checkerboard / Izgara Tasarım (Fotoğraf 1'deki tarz) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {facilities.map((facility, index) => {
              const isImageFirst = index === 0 || index === 1;

              return (
                <div
                  key={facility.title}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col sm:flex-row group"
                >
                  {/* Image side */}
                  <div className={`sm:w-1/2 overflow-hidden aspect-[4/3] sm:aspect-auto ${isImageFirst ? "order-1" : "order-1 sm:order-2"}`}>
                    <img
                      src={facility.image}
                      alt={facility.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.src = hero;
                      }}
                    />
                  </div>

                  {/* Content side */}
                  <div className={`sm:w-1/2 p-6 flex flex-col justify-between ${isImageFirst ? "order-2" : "order-2 sm:order-1"}`}>
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2">
                        {facility.icon}
                        <span className="font-mono text-xs uppercase font-bold text-slate-400">{facility.en}</span>
                      </div>
                      <h3 className="font-extrabold text-lg text-slate-900 leading-snug">
                        {facility.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {facility.desc}
                      </p>
                    </div>

                    <div className="pt-4 mt-2 border-t border-slate-100">
                      <Link
                        to={facility.link}
                        className="inline-flex items-center text-xs font-bold text-primary hover:text-primary/80 transition-colors group/link"
                      >
                        <span className="border-b border-primary pb-0.5">{t("fac.readMore")}</span>
                        <ArrowRight className="ml-1 h-3.5 w-3.5 group-hover/link:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 7. HİZMET VERİLEN SEKTÖRLER (SECTORS) ───────────────────────────── */}
      <section className="container-x py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t("sec.badge")}</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">{t("sec.title")}</h2>
            <p className="text-sm text-slate-600 mt-1">{t("sec.subtitle")}</p>
          </div>
          <Link to="/profiller" className="text-sm font-semibold text-primary hover:underline">
            {t("nav.profiller")} →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s, i) => (
            <Link
              key={s.id}
              to="/sektorler/$slug"
              params={{ slug: s.slug }}
              className="group relative overflow-hidden rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={s.image_url}
                  alt={s.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src = hero;
                  }}
                />
              </div>
              <div className="p-5">
                <span className="font-mono text-xs font-bold text-primary">0{i + 1}</span>
                <h3 className="mt-1 text-lg font-bold text-slate-900 group-hover:text-primary transition-colors">{s.title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">{s.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── 8. KURUMSAL DEĞERLER (VALUES) ──────────────────────────────────── */}
      <section className="bg-slate-50 py-16 border-y border-slate-200">
        <div className="container-x">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="eyebrow">{t("val.badge")}</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">{t("val.title")}</h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v) => (
              <div key={v.t} className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex items-start gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <v.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{v.t}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{v.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 9. GÜNCEL HABERLER (POSTS) ─────────────────────────────────────── */}
      <section className="container-x py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t("nav.haberler")}</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">Hilal'den Güncel Gelişmeler</h2>
          </div>
          <Link to="/haberler" className="text-sm font-semibold text-primary hover:underline">
            {t("nav.haberler")} →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {posts.slice(0, 4).map((p) => (
            <Link
              key={p.id}
              to="/haberler/$slug"
              params={{ slug: p.slug }}
              className="group grid gap-4 sm:grid-cols-[180px_1fr] rounded-xl overflow-hidden bg-white border border-slate-200 p-3 shadow-2xs hover:border-primary/40 transition-all"
            >
              <img
                src={p.image_url}
                alt={p.title}
                loading="lazy"
                className="aspect-video w-full rounded-lg object-cover sm:aspect-square"
                onError={(e) => {
                  e.currentTarget.src = hero;
                }}
              />
              <div className="flex flex-col justify-center">
                <p className="font-mono text-xs text-slate-500">
                  {new Date(p.published_at).toLocaleDateString(
                    language === "tr" ? "tr-TR" : language === "de" ? "de-DE" : language === "ru" ? "ru-RU" : language === "fa" ? "fa-IR" : "en-US"
                  )}
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-primary transition-colors leading-snug">
                  {p.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── 10. ÇAĞRI VE İLETİŞİM (CTA) ────────────────────────────────────── */}
      <section className="bg-primary text-primary-foreground py-14">
        <div className="container-x flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t("cta.title")}</h2>
            <p className="mt-1.5 max-w-xl text-steel text-xs sm:text-sm">
              {t("cta.subtitle")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary" className="shadow-sm font-semibold">
              <Link to="/teklif-al">{t("cta.quote")}</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            >
              <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
