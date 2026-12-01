import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Sparkles, Layers, ArrowRight, Palette, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { ScrollReveal, RalSurfacePreviewer } from "@/components/site/MotionPrimitives";

export const Route = createFileRoute("/renk-paleti")({
  head: () => ({
    meta: [
      { title: "Renk Paleti (RAL, Eloksal & Ahşap Desen) | Hilal Alüminyum" },
      {
        name: "description",
        content:
          "QUALICOAT elektrostatik toz boya RAL renkleri, QUALANOD eloksal kaplamalar ve ahşap desen transfer yüzey kartelası.",
      },
      { property: "og:title", content: "Renk Paleti | Hilal Alüminyum" },
      {
        property: "og:description",
        content: "RAL toz boya, eloksal ve ahşap desen yüzey seçeneklerini canlı önizleyin ve teklife ekleyin.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RenkPaletiPage,
});

const SURFACE_SPECS = [
  {
    icon: Palette,
    badge: "QUALICOAT & SEASIDE",
    title: "Elektrostatik Toz Boya (RAL)",
    capacity: "18.000 Ton / Yıl",
    points: [
      "11.500 mm profil uzunluğuna kadar dikey ve yatay boyama",
      "Tüm uluslararası RAL kodları, mat, parlak ve tekstüre efektler",
      "Kıyı bölgeleri için yüksek korozyon dirençli Seaside ön işlem",
    ],
  },
  {
    icon: Sparkles,
    badge: "QUALANOD SERTİFİKALI",
    title: "Eloksal Yüzey İşlem (Anodizing)",
    capacity: "16.500 Ton / Yıl",
    points: [
      "10–25 mikron arası mimari ve endüstriyel kaplama kalınlığı",
      "Doğal mat, parlak kimyasal parlatma, inox, bronz ve şampanya tonları",
      "UV ışınlarına ve dış hava koşullarına karşı solmayan koruma",
    ],
  },
  {
    icon: Layers,
    badge: "DEKORATİF TRANSFER",
    title: "Ahşap Desen Kaplama",
    capacity: "Yüksek UV Dayanımı",
    points: [
      "Altın meşe, koyu ceviz, maun ve tik ağacı doğal doku görünümü",
      "Alüminyumun mukavemeti ile ahşabın sıcak mimari estetiği",
      "Bakım gerektirmeyen, çizilmeye ve solmaya dayanıklı yüzey",
    ],
  },
];

function RenkPaletiPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Yüzey İşlem & Kartela"
        title="RAL, Eloksal & Ahşap Desen Renk Paleti"
        text="Projeniz için en uygun rengi ve yüzey dokusunu canlı metalik önizleme ile seçin, tek tıkla teklif formuna aktarın."
      />

      {/* İnteraktif Kartela */}
      <section className="container-x py-12">
        <ScrollReveal>
          <RalSurfacePreviewer />
        </ScrollReveal>
      </section>

      {/* Yüzey İşlem Standartları */}
      <section className="bg-white border-y border-[#DCE7E0] py-14">
        <div className="container-x space-y-8">
          <ScrollReveal className="max-w-2xl">
            <p className="eyebrow flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Uluslararası Yüzey Standartları
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0D2218]">
              Uzun Ömürlü ve Sertifikalı Yüzey Kaplamaları
            </h2>
            <p className="mt-2 text-sm text-[#4C6256] leading-relaxed">
              Edirne OSB tesislerimizdeki tam otomatik eloksal ve dikey/yatay toz boya hatlarımızda her parti mikron ve
              yapışma testlerinden geçirilir.
            </p>
          </ScrollReveal>

          <div className="grid gap-6 md:grid-cols-3">
            {SURFACE_SPECS.map((spec, idx) => (
              <ScrollReveal key={spec.title} delay={idx * 70}>
                <div className="hilal-card p-6 h-full flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#005A32] text-[#F5C400] shadow-sm">
                        <spec.icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-[#EAF4EE] px-3 py-1 font-mono text-[10px] font-extrabold text-[#005A32]">
                        {spec.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-extrabold text-[#0D2218]">{spec.title}</h3>
                    <p className="font-mono text-xs font-bold text-[#C28E00]">{spec.capacity}</p>
                    <ul className="space-y-2 pt-2">
                      {spec.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-xs text-[#4C6256] leading-relaxed">
                          <CheckCircle2 className="h-4 w-4 text-[#005A32] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <div className="rounded-3xl bg-forest-gradient p-7 sm:p-9 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#F5C400]">
                  Özel RAL &amp; Numune Talebi
                </p>
                <h3 className="mt-1 font-display text-xl sm:text-2xl font-black">
                  Projenize özel renk kodu veya fiziksel kartela mı gerekiyor?
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#CBE6D7]">
                  İstediğiniz RAL koduyla doğrudan pencere talebi oluşturabilir veya satış ekibimizden teklif alabilirsiniz.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Button
                  asChild
                  size="lg"
                  className="sheen-hover rounded-2xl bg-gold-gradient text-[#00381E] font-extrabold shadow-gold hover:brightness-105"
                >
                  <Link to="/pencere-talebi">
                    Pencere Talebi Aç <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  className="rounded-2xl border border-white/25 bg-white/10 text-white hover:bg-white/20 font-bold"
                >
                  <Link to="/teklif-al">Genel Teklif Al</Link>
                </Button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </SiteLayout>
  );
}
