import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { submitQuote } from "@/lib/api.functions";

export const Route = createFileRoute("/teklif-al")({
  validateSearch: z.object({ urun: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Teklif Al | Hilal Alüminyum" },
      { name: "description", content: "Alüminyum profil ihtiyacınız için hızlı fiyat teklifi isteyin." },
      { property: "og:title", content: "Teklif Al | Hilal Alüminyum" },
      { property: "og:description", content: "Alüminyum profil fiyat teklifi formu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { urun } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    setBusy(true);
    try {
      await submitQuote({ data: { name: get("name"), company: get("company"), email: get("email"), phone: get("phone"), product: get("product"), message: get("message") } });
      setDone(true);
    } catch {
      toast.error("Form gönderilemedi. Lütfen bilgileri kontrol edin.");
    } finally { setBusy(false); }
  }
  return (
    <SiteLayout>
      <PageHero eyebrow="Teklif Al" title="Fiyat teklifi isteyin" text="Formu doldurun, satış ekibimiz en kısa sürede sizinle iletişime geçsin." />
      <section className="container-x max-w-3xl py-16">
        {done ? (
          <div className="bg-card p-10 text-center shadow-card">
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
            <h2 className="mt-4 text-2xl font-bold">Talebiniz alındı</h2>
            <p className="mt-2 text-muted-foreground">Teşekkür ederiz, en kısa sürede dönüş yapacağız.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="grid gap-5 bg-card p-8 shadow-card sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="name">Ad Soyad *</Label><Input id="name" name="name" required minLength={2} maxLength={100} /></div>
            <div className="space-y-2"><Label htmlFor="company">Firma</Label><Input id="company" name="company" maxLength={150} /></div>
            <div className="space-y-2"><Label htmlFor="email">E-posta *</Label><Input id="email" name="email" type="email" required maxLength={200} /></div>
            <div className="space-y-2"><Label htmlFor="phone">Telefon</Label><Input id="phone" name="phone" maxLength={30} /></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="product">Ürün / Profil</Label><Input id="product" name="product" defaultValue={urun ?? ""} maxLength={150} /></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="message">Mesaj (ölçü, alaşım, adet)</Label><Textarea id="message" name="message" rows={5} maxLength={2000} /></div>
            <Button type="submit" size="lg" disabled={busy} className="sm:col-span-2">{busy ? "Gönderiliyor..." : "Teklif İste"}</Button>
          </form>
        )}
      </section>
    </SiteLayout>
  );
}
