import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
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
  Globe2,
  CheckCircle2,
  Users2,
  Building2,
  Award,
  ChevronRight,
  Phone,
  Sparkles,
  Newspaper,
  Palette,
  Grid2X2,
  Factory,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, COMPANY } from "@/components/site/SiteLayout";
import {
  ScrollReveal,
  AnimatedCounter,
  LiveLmeTickerCard,
} from "@/components/site/MotionPrimitives";
import { ExportAchievements } from "@/components/site/ExportAchievements";
import { CbamSection } from "@/components/site/CbamSection";
import { HeroCbamVideo } from "@/components/site/HeroCbamVideo";
import { getSectors, getPosts } from "@/lib/api.functions";
import { useLanguage } from "@/lib/i18n";
import hero from "@/assets/hero.jpg";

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

function Home() {
  const { data: sectors } = useSuspenseQuery(sectorsQ);
  const { data: posts } = useSuspenseQuery(postsQ);
  const { t, language } = useLanguage();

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
      to: "/pencere-talebi",
      icon: Grid2X2,
      title: t("nav.pencereTalebi"),
      sub: "Ölçü & seri seç, otomatik talep aç",
      featured: true,
    },
    {
      to: "/renk-paleti",
      icon: Palette,
      title: t("nav.renkPaleti"),
      sub: "RAL, Eloksal & Ahşap desen kartelası",
      featured: false,
    },
    {
      to: "/uretim",
      icon: Factory,
      title: t("nav.uretim"),
      sub: "Pres hatları, alaşımlar & CNC işleme",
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
      to: "/hesaplama",
      icon: Calculator,
      title: t("quick.calc"),
      sub: t("quick.calcSub"),
      featured: false,
    },
    {
      to: "/kataloglar",
      icon: BookOpen,
      title: t("quick.catalogs"),
      sub: t("quick.catalogsSub"),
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
      to: "/teklif-al",
      icon: Sparkles,
      title: t("quick.quote"),
      sub: t("quick.quoteSub"),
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

  const dateLocale =
    language === "tr"
      ? "tr-TR"
      : language === "de"
      ? "de-DE"
      : language === "ru"
      ? "ru-RU"
      : language === "fa"
      ? "fa-IR"
      : language === "ar"
      ? "ar-SA"
      : "en-US";

  return (
    <SiteLayout>
      {/* ─── 1. HERO BANNER ──────────────────────────────────────────────────── */}
      <section className="container-x pt-6 pb-6">
        <div className="relative overflow-hidden rounded-[28px] bg-forest-gradient text-white shadow-[0_24px_60px_-20px_rgba(0,56,30,0.58)] border border-[#0E7D4A]/45">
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

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  asChild
                  size="lg"
                  className="sheen-hover rounded-2xl bg-gold-gradient text-[#00381E] hover:brightness-105 font-extrabold h-12 px-6 shadow-gold border-0 transition-transform active:scale-95"
                >
                  <Link to="/pencere-talebi">
                    <Grid2X2 className="mr-2 h-4.5 w-4.5 stroke-[2.5]" />
                    {t("nav.pencereTalebi")}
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

            {/* Right Visual: Clean Facility Showcase Card (No floating logo balloon) */}
            <div className="relative flex flex-col items-stretch gap-4 sm:flex-row">
              <div className="relative min-h-[260px] flex-1 overflow-hidden rounded-3xl border border-white/20 bg-[#002D18]/65 shadow-2xl backdrop-blur">
                <div className="relative h-full w-full overflow-hidden">
                  <img
                    src={hero}
                    alt="Hilal Alüminyum Ekstrüzyon ve Profil Stokları"
                    width={1920}
                    height={1088}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#002E19]/90 via-[#002E19]/25 to-transparent" />

                  <div className="absolute bottom-3.5 left-4 right-4 flex flex-col items-start gap-2">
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
              <div className="sm:w-[210px] sm:shrink-0">
                <HeroCbamVideo />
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

      {/* ─── 3. KURUMSAL KPI KARTLARI ────────────────────────────────────────── */}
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

      {/* ─── 4. HIZLI ERİŞİM PORTALI (TÜM AYRI SAYFALARA YÖNLENDİRME) ────────── */}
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
            <ScrollReveal key={item.to} delay={idx * 45}>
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

      <ExportAchievements />

      {/* ─── 5. ÖNE ÇIKAN SEKTÖRLER ──────────────────────────────────────────── */}
      <section className="container-x py-14 border-t border-[#DCE7E0]">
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
          {sectors.slice(0, 6).map((s, i) => (
            <ScrollReveal key={s.id} delay={i * 55}>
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

      <CbamSection />

      {/* ─── 6. KURUMSAL DEĞERLER ────────────────────────────────────────────── */}
      <section className="bg-white py-14 border-y border-[#DCE7E0]">
        <div className="container-x">
          <ScrollReveal className="text-center max-w-xl mx-auto mb-10">
            <p className="eyebrow">{t("val.badge")}</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0D2218]">{t("val.title")}</h2>
          </ScrollReveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, idx) => (
              <ScrollReveal key={v.t} delay={idx * 45}>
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

      {/* ─── 7. GÜNCEL HABERLER ──────────────────────────────────────────────── */}
      <section className="container-x py-14">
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
            <ScrollReveal key={p.id} delay={idx * 55}>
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
                      {new Date(p.published_at).toLocaleDateString(dateLocale)}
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

      {/* ─── 8. ÇAĞRI VE İLETİŞİM BANNERI ────────────────────────────────────── */}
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
                  <Link to="/pencere-talebi">
                    {t("nav.pencereTalebi")} <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  className="rounded-2xl border border-white/25 bg-white/10 text-white hover:bg-white/20 backdrop-blur font-bold h-12 px-5"
                >
                  <Link to="/teklif-al">{t("cta.quote")}</Link>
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
