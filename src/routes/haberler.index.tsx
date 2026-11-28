import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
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
      <PageHero
        eyebrow="hilal.com.tr Canlı Akış"
        title="Güncel haberler ve etkinlikler"
        text="Fuar katılımlarımız, yeni tesis yatırımlarımız ve kurumsal duyurularımız."
      />
      <section className="container-x grid gap-6 py-12 md:grid-cols-2 lg:grid-cols-3">
        {data.map((p, idx) => (
          <ScrollReveal key={p.id} delay={idx * 55}>
            <Link
              to="/haberler/$slug"
              params={{ slug: p.slug }}
              className="hilal-card group flex flex-col overflow-hidden h-full"
            >
              <div className="overflow-hidden">
                <img
                  src={p.image_url}
                  alt={p.title}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#C28E00]">
                    {new Date(p.published_at).toLocaleDateString("tr-TR")}
                  </span>
                  <span className="rounded-full bg-[#EAF4EE] px-2 py-0.5 text-[10px] font-extrabold text-[#005A32]">
                    CANLI
                  </span>
                </div>
                <h2 className="mt-2 font-display text-lg font-extrabold text-[#0D2218] group-hover:text-[#005A32] transition-colors leading-snug">
                  {p.title}
                </h2>
                <p className="mt-2 text-sm text-[#4C6256] line-clamp-3 leading-relaxed">{p.excerpt}</p>
              </div>
            </Link>
          </ScrollReveal>
        ))}
      </section>
    </SiteLayout>
  );
}
