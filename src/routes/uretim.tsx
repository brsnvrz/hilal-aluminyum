import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Cpu, Gauge, Layers } from "lucide-react";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { ScrollReveal, AnimatedCounter } from "@/components/site/MotionPrimitives";
import { useLanguage } from "@/lib/i18n";
import hero from "@/assets/hero.jpg";
import yapiMimariImg from "@/assets/yapi-mimari.jpg";
import eloksalBoyaImg from "@/assets/eloksal-boya.jpg";
import cncYalitimImg from "@/assets/cnc-yalitim.jpg";
import standartProfilImg from "@/assets/standart-profil.jpg";

export const Route = createFileRoute("/uretim")({
  head: () => ({
    meta: [
      { title: "Üretim & Tesisler | Hilal Alüminyum" },
      {
        name: "description",
        content:
          "Edirne OSB tesislerimizde 1.100–2.700 ton ekstrüzyon pres hatları, 6000 serisi alaşım üretimi, CNC mekanik işleme, eloksal ve elektrostatik toz boya.",
      },
      { property: "og:title", content: "Üretim & Tesisler | Hilal Alüminyum" },
      {
        property: "og:description",
        content: "25.000 ton yıllık ekstrüzyon kapasitesi, 6000 serisi alaşımlar ve entegre üretim tesislerimiz.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UretimPage,
});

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

const ALLOY_MATRIX = [
  { temper: "F", desc: "Üretildiği Gibi (Ham Ekstrüzyon)", 6060: true, 6063: true, "6005A": true, 6082: true, 6061: true },
  { temper: "T4", desc: "Çözeltiye Alınmış & Doğal Yaşlandırılmış", 6060: true, 6063: true, "6005A": false, 6082: true, 6061: true },
  { temper: "T5", desc: "Pres Çıkışı Soğutulup Yapay Yaşlandırılmış", 6060: true, 6063: true, "6005A": true, 6082: true, 6061: true },
  { temper: "T6", desc: "Tam Yapay Yaşlandırılmış (Maksimum Mukavemet)", 6060: true, 6063: true, "6005A": true, 6082: true, 6061: true },
  { temper: "T66", desc: "Yüksek Mekanik Değerli Özel Isıl İşlem", 6060: true, 6063: true, "6005A": false, 6082: false, 6061: false },
  { temper: "T6510", desc: "Gerilimi Alınmış Haddelenmiş Profil", 6060: false, 6063: false, "6005A": false, 6082: true, 6061: false },
];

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

function UretimPage() {
  const [activePressIdx, setActivePressIdx] = useState(2);
  const { t } = useLanguage();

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
      link: "/renk-paleti",
    },
    {
      title: t("fac.powTitle"),
      en: "Powder Coating",
      desc: t("fac.powDesc"),
      image: yapiMimariImg,
      link: "/renk-paleti",
    },
  ];

  return (
    <SiteLayout>
      <PageHero
        eyebrow={t("fac.badge")}
        title={t("fac.title")}
        text={t("fac.subtitle")}
      />

      {/* 1. EKSTRÜZYON PRES HATLARIMIZ */}
      <section className="py-14 bg-mint-dots border-b border-[#DCE7E0]">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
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

      {/* 2. ALAŞIM TABLOSU & MEKANİK İŞLEMLER */}
      <section className="py-16 bg-white border-b border-[#DCE7E0]">
        <div className="container-x space-y-10">
          <ScrollReveal className="max-w-3xl space-y-2">
            <p className="eyebrow">{t("offer.title")}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#0D2218]">{t("offer.sub")}</h2>
            <p className="text-sm text-[#4C6256] leading-relaxed">{t("offer.desc")}</p>
          </ScrollReveal>

          <div className="grid gap-8 lg:grid-cols-12 items-start">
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

      {/* 3. 4 ENTEGRE ÜRETİM SÜRECİ */}
      <section className="py-16 bg-background">
        <div className="container-x space-y-10">
          <ScrollReveal className="text-center max-w-2xl mx-auto space-y-2">
            <p className="eyebrow">{t("fac.badge")}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#0D2218]">Entegre Üretim Süreçleri</h2>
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
    </SiteLayout>
  );
}
