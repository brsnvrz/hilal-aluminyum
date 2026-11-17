import { createFileRoute, Link } from "@tanstack/react-router";
import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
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
      <PageHero eyebrow="E-Katalog" title="Ürün kataloglarımız" text="Profil, sistem ve aksesuar kataloglarımız." />
      <section className="container-x grid gap-6 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {CATALOGS.map((c) => (
          <div key={c.pdf} className="flex flex-col bg-card p-6 shadow-card">
            <a href={c.pdf} target="_blank" rel="noreferrer" aria-label={`${c.title} PDF`}><img src={c.image} alt={c.title} loading="lazy" className="aspect-[3/4] w-full object-contain bg-muted" /></a>
            <h2 className="mt-5 flex-1 font-bold">{c.title}</h2>
            <Button asChild variant="outline" className="mt-4"><a href={c.pdf} target="_blank" rel="noreferrer"><FileDown />PDF Aç</a></Button>
            <Button asChild variant="ghost" className="mt-2"><Link to="/teklif-al" search={{ urun: `Katalog: ${c.title}` }}>Teklif Al</Link></Button>
          </div>
        ))}
      </section>
    </SiteLayout>
  );
}
