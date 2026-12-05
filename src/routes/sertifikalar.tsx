import { createFileRoute } from "@tanstack/react-router";
import { Award } from "lucide-react";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { ExportAchievements } from "@/components/site/ExportAchievements";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
import { CERTIFICATES } from "@/lib/documents";

export const Route = createFileRoute("/sertifikalar")({
  head: () => ({
    meta: [
      { title: "Sertifikalarımız | Hilal Alüminyum" },
      { name: "description", content: "Hilal Alüminyum kalite ve yönetim sistemi sertifikaları." },
      { property: "og:title", content: "Sertifikalarımız | Hilal Alüminyum" },
      { property: "og:description", content: "Kalite belgelerimiz." },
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
        eyebrow="ISO · TSE · QUALANOD · QUALICOAT"
        title="Kalite belgelerimiz"
        text="Hilal Alüminyum uluslararası kalite sertifikaları ve test belgeleri."
      />
      <section className="container-x grid gap-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {CERTIFICATES.map((image, i) => (
          <ScrollReveal key={image} delay={i * 50}>
            <a
              href={image}
              target="_blank"
              rel="noreferrer"
              className="hilal-card group flex flex-col p-4 h-full"
              aria-label={`Belge ${i + 1} — tam boyut`}
            >
              <div className="overflow-hidden rounded-xl bg-[#F3F7F4] border border-[#DCE7E0] p-2">
                <img
                  src={image}
                  alt={`Hilal Alüminyum kalite belgesi ${i + 1}`}
                  loading="lazy"
                  className="aspect-[3/4] w-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs font-bold text-[#005A32]">
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-[#C28E00]" /> Belge #{i + 1}
                </span>
                <span className="rounded-full bg-[#EAF4EE] px-2.5 py-0.5 text-[10px]">Tam Boyut →</span>
              </div>
            </a>
          </ScrollReveal>
        ))}
      </section>
      <ExportAchievements />
    </SiteLayout>
  );
}
