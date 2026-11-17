import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { getSectors } from "@/lib/api.functions";

const q = queryOptions({ queryKey: ["sectors"], queryFn: () => getSectors() });

export const Route = createFileRoute("/profiller")({
  head: () => ({
    meta: [
      { title: "Profillerimiz | Hilal Alüminyum" },
      { name: "description", content: "Yapı, solar enerji, otomotiv, raylı sistem, aydınlatma ve özel talepler için alüminyum profiller." },
      { property: "og:title", content: "Profillerimiz | Hilal Alüminyum" },
      { property: "og:description", content: "Sektöre özel alüminyum profil çözümleri." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(q);
  return (
    <SiteLayout>
      <PageHero eyebrow="Profillerimiz" title="Sektöre özel alüminyum profiller" text="Standart stok profillerinden çizime özel kalıplara kadar tüm ihtiyaçlarınız için." />
      <section className="container-x grid gap-6 py-16 md:grid-cols-2">
        {data.map((s) => (
          <Link key={s.id} to="/sektorler/$slug" params={{ slug: s.slug }} className="group grid overflow-hidden bg-card shadow-card sm:grid-cols-2">
            <img src={s.image_url} alt={s.title} loading="lazy" className="h-full min-h-48 w-full object-cover" />
            <div className="p-6">
              <h2 className="text-2xl font-bold group-hover:text-primary">{s.title}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{s.summary}</p>
              <span className="mt-5 inline-block text-sm font-semibold text-primary">Detaylar →</span>
            </div>
          </Link>
        ))}
      </section>
    </SiteLayout>
  );
}
