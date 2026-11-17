import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { getPost } from "@/lib/api.functions";

const q = (slug: string) => queryOptions({ queryKey: ["post", slug], queryFn: () => getPost({ data: { slug } }) });

export const Route = createFileRoute("/haberler/$slug")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(q(params.slug));
    if (!p) throw notFound();
    return { title: p.title, excerpt: p.excerpt, image: p.image_url };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} | Hilal Alüminyum` },
          { name: "description", content: loaderData.excerpt },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.excerpt },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
          ...(loaderData.image.startsWith("https://") ? [{ property: "og:image", content: loaderData.image }, { name: "twitter:image", content: loaderData.image }] : []),
        ]
      : [{ title: "Bulunamadı | Hilal Alüminyum" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => <SiteLayout><div className="container-x py-24 text-center"><h1 className="text-3xl font-bold">Haber bulunamadı</h1><Link to="/haberler" className="mt-4 inline-block text-primary">Haberlere dön</Link></div></SiteLayout>,
  component: Page,
});

function Page() {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(q(slug));
  if (!p) return null;
  return (
    <SiteLayout>
      <article className="container-x max-w-3xl py-16">
        <Link to="/haberler" className="text-sm text-primary">← Haberler</Link>
        <p className="mt-6 font-mono text-xs text-muted-foreground">{new Date(p.published_at).toLocaleDateString("tr-TR")}</p>
        <h1 className="mt-2 text-4xl font-extrabold">{p.title}</h1>
        {p.image_url && <img src={p.image_url} alt={p.title} className="mt-8 w-full object-cover" />}
        <div className="mt-8 whitespace-pre-line text-lg leading-relaxed text-foreground/85">{p.body}</div>
      </article>
    </SiteLayout>
  );
}
