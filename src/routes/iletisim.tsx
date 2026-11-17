import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Phone, MapPin, Mail, MessageCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, PageHero, COMPANY } from "@/components/site/SiteLayout";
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

  const items = [
    { icon: Phone, t: "Telefon", v: COMPANY.phone, href: COMPANY.phoneHref },
    waItem,
    { icon: Mail, t: "E-posta", v: COMPANY.email, href: `mailto:${COMPANY.email}` },
    { icon: MapPin, t: "Adres", v: COMPANY.address, href: COMPANY.maps },
    { icon: Clock, t: "Çalışma Saatleri", v: "Pzt–Cmt 08:30 – 18:00" },
  ];
  return (
    <SiteLayout>
      <PageHero eyebrow="İletişim" title="Bize ulaşın" />
      <section className="container-x grid gap-8 py-16 lg:grid-cols-2">
        <div className="space-y-4">
          {items.map((i) => (
            <a key={i.t} href={i.href} target={i.href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="flex gap-4 bg-card p-5 shadow-card">
              <i.icon className="h-5 w-5 shrink-0 text-primary" />
              <div><p className="eyebrow">{i.t}</p><p className="mt-1 font-medium">{i.v}</p></div>
            </a>
          ))}
          <Button asChild size="lg" className="w-full"><Link to="/teklif-al">Teklif Formu</Link></Button>
        </div>
        <iframe title="Harita" className="min-h-96 w-full border-0 shadow-card" loading="lazy"
          src="https://www.google.com/maps?q=Dr.+Cemil+Beng%C3%BC+Cd.+No:62+K%C3%A2%C4%9F%C4%B1thane+%C4%B0stanbul&output=embed" />
      </section>
    </SiteLayout>
  );
}
