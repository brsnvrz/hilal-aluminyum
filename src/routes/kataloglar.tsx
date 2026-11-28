import { createFileRoute, Link } from "@tanstack/react-router";
import { FileDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
import { CATALOGS } from "@/lib/documents";

export const Route = createFileRoute("/kataloglar")({
  head: () => ({
    meta: [
      { title: "E-Katalog | Hilal Alüminyum" },
      { name: "description", content: "Hilal Alüminyum profil kataloglarını inceleyin." },
      { property: "og:title", content: "E-Katalog | Hilal Alüminyum" },
      { property: "og:description", content: "Alüminyum profil kataloglarımız." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Resmi PDF Kütüphanesi"
        title="Ürün kataloglarımız"
        text="Profil, mimari sistem ve aksesuar teknik kataloglarımızı doğrudan PDF olarak inceleyin."
      />
      <section className="container-x grid gap-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {CATALOGS.map((c, idx) => (
          <ScrollReveal key={c.pdf} delay={idx * 55}>
            <div className="hilal-card flex flex-col p-5 h-full">
              <a
                href={c.pdf}
                target="_blank"
                rel="noreferrer"
                aria-label={`${c.title} PDF`}
                className="overflow-hidden rounded-xl bg-[#F3F7F4] border border-[#DCE7E0] p-2 group"
              >
                <img
                  src={c.image}
                  alt={c.title}
                  loading="lazy"
                  className="aspect-[3/4] w-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </a>
              <span className="mt-4 inline-block w-fit rounded-full bg-[#FFF7D6] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#00381E]">
                RESMİ PDF
              </span>
              <h2 className="mt-2 flex-1 font-display text-base font-extrabold text-[#0D2218] leading-snug">
                {c.title}
              </h2>
              <div className="mt-4 space-y-2">
                <Button
                  asChild
                  className="sheen-hover w-full rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold"
                >
                  <a href={c.pdf} target="_blank" rel="noreferrer">
                    <FileDown className="mr-1.5 h-4 w-4 text-[#F5C400]" /> PDF Aç
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full rounded-xl border-[#DCE7E0] hover:bg-[#FFF7D6] hover:border-[#F5C400] text-[#00381E] font-bold"
                >
                  <Link to="/teklif-al" search={{ urun: `Katalog: ${c.title}` }}>
                    <Sparkles className="mr-1.5 h-3.5 w-3.5 text-[#005A32]" /> Teklif Al
                  </Link>
                </Button>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </section>
    </SiteLayout>
  );
}
