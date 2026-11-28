import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Phone, MapPin, Mail, MessageCircle, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, PageHero, COMPANY } from "@/components/site/SiteLayout";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
import { getPublicActiveWhatsapp } from "@/lib/api.functions";

export const Route = createFileRoute("/iletisim")({
  head: () => ({
    meta: [
      { title: "İletişim | Hilal Alüminyum" },
      { name: "description", content: "Hilal Alüminyum Kağıthane / İstanbul iletişim bilgileri, adres ve harita." },
      { property: "og:title", content: "İletişim | Hilal Alüminyum" },
      { property: "og:description", content: "Bize ulaşın: (0212) 224 25 70" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { data: activeWa } = useQuery({
    queryKey: ["public-whatsapp"],
    queryFn: () => getPublicActiveWhatsapp(),
  });

  const waItem = activeWa?.available
    ? {
        icon: MessageCircle,
        t: "WhatsApp",
        v: activeWa.label ? `${activeWa.label} (+${activeWa.phone})` : `+${activeWa.phone}`,
        href: activeWa.url || undefined,
      }
    : {
        icon: MessageCircle,
        t: "WhatsApp",
        v: "Hatlarımız şu anda meşguldür (Telefonla arayınız)",
        href: COMPANY.phoneHref,
      };

  const items: { icon: typeof Phone; t: string; v: string; href?: string }[] = [
    { icon: Phone, t: "Telefon", v: COMPANY.phone, href: COMPANY.phoneHref },
    waItem,
    { icon: Mail, t: "E-posta", v: COMPANY.email, href: `mailto:${COMPANY.email}` },
    { icon: MapPin, t: "Adres", v: COMPANY.address, href: COMPANY.maps },
    { icon: Clock, t: "Çalışma Saatleri", v: "Pzt–Cmt 08:30 – 18:00" },
  ];

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Kurumsal & İletişim"
        title="Bize ulaşın"
        text="Kağıthane Merkez ve Edirne OSB üretim tesislerimizle tüm sorularınız için yanınızdayız."
      />
      <section className="container-x grid gap-8 py-12 lg:grid-cols-2">
        <ScrollReveal direction="left" className="space-y-4">
          {items.map((i) => (
            <a
              key={i.t}
              href={i.href}
              target={i.href?.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="hilal-card flex items-center gap-4 p-5"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#005A32] text-[#F5C400]">
                <i.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="eyebrow">{i.t}</p>
                <p className="mt-1 font-bold text-[#0D2218]">{i.v}</p>
              </div>
            </a>
          ))}
          <Button
            asChild
            size="lg"
            className="sheen-hover w-full h-12 rounded-2xl bg-gold-gradient text-[#00381E] font-extrabold shadow-gold hover:brightness-105"
          >
            <Link to="/teklif-al">
              Teklif Formu <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </ScrollReveal>

        <ScrollReveal direction="right">
          <div className="hilal-card overflow-hidden h-full min-h-[420px]">
            <iframe
              title="Harita"
              className="h-full min-h-[420px] w-full border-0"
              loading="lazy"
              src="https://www.google.com/maps?q=Dr.+Cemil+Beng%C3%BC+Cd.+No:62+K%C3%A2%C4%9F%C4%B1thane+%C4%B0stanbul&output=embed"
            />
          </div>
        </ScrollReveal>
      </section>
    </SiteLayout>
  );
}
