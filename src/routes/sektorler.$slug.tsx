import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/site/SiteLayout";
import { getSector } from "@/lib/api.functions";

const q = (slug: string) => queryOptions({ queryKey: ["sector", slug], queryFn: () => getSector({ data: { slug } }) });

export const Route = createFileRoute("/sektorler/$slug")({
  loader: async ({ context, params }) => {
    const s = await context.queryClient.ensureQueryData(q(params.slug));
    if (!s) throw notFound();
    return { title: s.title, summary: s.summary, image: s.image_url };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} Profilleri | Hilal Alüminyum` },
          { name: "description", content: loaderData.summary },
          { property: "og:title", content: `${loaderData.title} | Hilal Alüminyum` },
          { property: "og:description", content: loaderData.summary },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
          ...(loaderData.image.startsWith("https://") ? [
            { property: "og:image", content: loaderData.image },
            { name: "twitter:image", content: loaderData.image },
          ] : []),
        ]
      : [{ title: "Bulunamadı | Hilal Alüminyum" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => <SiteLayout><div className="container-x py-24 text-center"><h1 className="text-3xl font-bold">Sektör bulunamadı</h1><Link to="/profiller" className="mt-4 inline-block text-primary">Profillere dön</Link></div></SiteLayout>,
  component: Page,
});

function Page() {
  const { slug } = Route.useParams();
  const { data: s } = useSuspenseQuery(q(slug));
  if (!s) return null;
  return (
    <SiteLayout>
      <section className="relative isolate overflow-hidden bg-graphite text-graphite-foreground">
        <img src={s.image_url} alt={s.title} className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="container-x py-24">
          <p className="eyebrow">Sektör</p>
          <h1 className="mt-3 text-5xl font-black">{s.title}</h1>
          <p className="mt-4 max-w-xl text-steel">{s.summary}</p>
        </div>
      </section>
      <section className="container-x grid gap-12 py-16 md:grid-cols-[1fr_320px]">
        <div className="whitespace-pre-line text-lg leading-relaxed text-foreground/85">{s.body}</div>
        <aside className="h-fit bg-card p-6 shadow-card">
          <h2 className="text-lg font-bold">Bu sektör için teklif alın</h2>
          <p className="mt-2 text-sm text-muted-foreground">Ölçü, alaşım ve adet bilgilerini iletin; size en kısa sürede dönüş yapalım.</p>
          <Button asChild className="mt-5 w-full"><Link to="/teklif-al" search={{ urun: s.title }}>Teklif Al</Link></Button>
        </aside>
      </section>
    </SiteLayout>
  );
}
