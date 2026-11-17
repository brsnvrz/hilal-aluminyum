import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { getPosts } from "@/lib/api.functions";

const q = queryOptions({ queryKey: ["posts"], queryFn: () => getPosts() });

export const Route = createFileRoute("/haberler/")({
  head: () => ({
    meta: [
      { title: "Haberler | Hilal Alüminyum" },
      { name: "description", content: "Hilal Alüminyum'dan fuar, etkinlik ve kurumsal haberler." },
      { property: "og:title", content: "Haberler | Hilal Alüminyum" },
      { property: "og:description", content: "Güncel haberler ve duyurular." },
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
      <PageHero eyebrow="Haberler" title="Güncel haberler ve etkinlikler" />
      <section className="container-x grid gap-8 py-16 md:grid-cols-2 lg:grid-cols-3">
        {data.map((p) => (
          <Link key={p.id} to="/haberler/$slug" params={{ slug: p.slug }} className="group bg-card shadow-card">
            <img src={p.image_url} alt={p.title} loading="lazy" className="aspect-video w-full object-cover" />
            <div className="p-6">
              <p className="font-mono text-xs text-muted-foreground">{new Date(p.published_at).toLocaleDateString("tr-TR")}</p>
              <h2 className="mt-2 text-lg font-bold group-hover:text-primary">{p.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </section>
    </SiteLayout>
  );
}
