import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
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
      <PageHero eyebrow="Sertifikalar" title="Kalite belgelerimiz" text="Hilal Alüminyum sertifikaları ve test belgeleri." />
      <section className="container-x grid gap-6 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {CERTIFICATES.map((image, i) => (
          <a key={image} href={image} target="_blank" rel="noreferrer" className="bg-card p-4 shadow-card" aria-label={`Belge ${i + 1} — tam boyut`}>
            <img src={image} alt={`Hilal Alüminyum kalite belgesi ${i + 1}`} loading="lazy" className="aspect-[3/4] w-full object-contain" />
          </a>
        ))}
      </section>
    </SiteLayout>
  );
}
