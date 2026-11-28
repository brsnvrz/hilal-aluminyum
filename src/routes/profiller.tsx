import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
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
      <PageHero
        eyebrow="Ürün Sistemleri"
        title="Sektöre özel alüminyum profiller"
        text="Standart stok profillerinden çizime özel kalıplara kadar tüm ihtiyaçlarınız için."
      />
      <section className="container-x grid gap-6 py-12 md:grid-cols-2">
        {data.map((s, idx) => (
          <ScrollReveal key={s.id} delay={idx * 60}>
            <Link
              to="/sektorler/$slug"
              params={{ slug: s.slug }}
              className="hilal-card group grid overflow-hidden sm:grid-cols-2 h-full"
            >
              <div className="relative overflow-hidden">
                <img
                  src={s.image_url}
                  alt={s.title}
                  loading="lazy"
                  className="h-full min-h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 rounded-full bg-[#005A32]/90 backdrop-blur px-3 py-1 font-mono text-[11px] font-extrabold text-[#F5C400]">
                  SERİ 0{idx + 1}
                </span>
              </div>
              <div className="p-6 flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#0D2218] group-hover:text-[#005A32] transition-colors">
                    {s.title}
                  </h2>
                  <p className="mt-2.5 text-sm text-[#4C6256] leading-relaxed">{s.summary}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#005A32] group-hover:translate-x-1 transition-transform">
                  Detay &amp; Teklif <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </ScrollReveal>
        ))}
      </section>
    </SiteLayout>
  );
}
