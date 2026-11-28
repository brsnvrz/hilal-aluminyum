import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { ScrollReveal } from "@/components/site/MotionPrimitives";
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
      await submitQuote({
        data: {
          name: get("name"),
          company: get("company"),
          email: get("email"),
          phone: get("phone"),
          product: get("product"),
          message: get("message"),
        },
      });
      setDone(true);
    } catch {
      toast.error("Form gönderilemedi. Lütfen bilgileri kontrol edin.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Hızlı Teklif"
        title="Fiyat teklifi isteyin"
        text="Formu doldurun, satış mühendislerimiz en kısa sürede sizinle iletişime geçsin."
      />
      <section className="container-x max-w-3xl py-12">
        <ScrollReveal>
          {done ? (
            <div className="hilal-card-gold p-10 text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#005A32] text-[#F5C400] shadow-lg">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-black text-[#0D2218]">Talebiniz alındı</h2>
              <p className="mt-2 text-sm text-[#4C6256]">Teşekkür ederiz, satış ekibimiz en kısa sürede dönüş yapacaktır.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="hilal-card grid gap-5 p-7 sm:p-9 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-bold text-[#234131]">Ad Soyad *</Label>
                <Input id="name" name="name" required minLength={2} maxLength={100} className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company" className="text-xs font-bold text-[#234131]">Firma</Label>
                <Input id="company" name="company" maxLength={150} className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold text-[#234131]">E-posta *</Label>
                <Input id="email" name="email" type="email" required maxLength={200} className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-xs font-bold text-[#234131]">Telefon</Label>
                <Input id="phone" name="phone" maxLength={30} className="rounded-xl" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="product" className="text-xs font-bold text-[#234131]">Ürün / Profil / RAL Kodu</Label>
                <Input id="product" name="product" defaultValue={urun ?? ""} maxLength={150} className="rounded-xl" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="message" className="text-xs font-bold text-[#234131]">Mesaj (ölçü, alaşım, adet)</Label>
                <Textarea id="message" name="message" rows={5} maxLength={2000} className="rounded-xl" />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={busy}
                className="sheen-hover sm:col-span-2 h-12 rounded-2xl bg-forest-gradient text-white font-extrabold shadow-lg hover:brightness-110"
              >
                <Send className="mr-2 h-4 w-4 text-[#F5C400]" />
                {busy ? "Gönderiliyor..." : "Teklif İste"}
              </Button>
            </form>
          )}
        </ScrollReveal>
      </section>
    </SiteLayout>
  );
}
