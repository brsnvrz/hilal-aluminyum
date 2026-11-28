import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import {
  Menu,
  X,
  Phone,
  MapPin,
  Mail,
  MessageCircle,
  FileText,
  Calculator,
  Layers,
  Award,
  Newspaper,
  Briefcase,
  Building2,
  Home,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import logo from "@/assets/brand/hilal-group-logo.png";
import hilalMark from "@/assets/brand/hilal-mark.png";
import { useLanguage } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { ScrollProgressBar } from "@/components/site/MotionPrimitives";
import { getPublicActiveWhatsapp, trackWhatsappClick } from "@/lib/api.functions";
import { cn } from "@/lib/utils";

export const COMPANY = {
  name: "Hilal Alüminyum",
  phone: "(0212) 224 25 70",
  phoneHref: "tel:+902122242570",
  whatsapp: "https://wa.me/905512135718",
  address: "Hürriyet Mah., Dr. Cemil Bengü Cd. No:62, 34403 Kağıthane / İstanbul",
  maps: "https://maps.google.com/?q=Hilal+Alüminyum+Kağıthane",
  email: "info@hilal.com.tr",
};

function Header() {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  const navItems = [
    { to: "/profiller", label: t("nav.profiller"), desc: "Sistemler ve profiller", icon: Layers },
    { to: "/kataloglar", label: t("nav.kataloglar"), desc: "Resmi PDF kataloglar", icon: FileText },
    { to: "/hesaplama", label: t("nav.hesaplama"), desc: "Canlı ağırlık & kesit", icon: Calculator },
    { to: "/sertifikalar", label: t("nav.sertifikalar"), desc: "ISO, TSE, Qualanod", icon: Award },
    { to: "/haberler", label: t("nav.haberler"), desc: "Fuar & güncel akış", icon: Newspaper },
    { to: "/kariyer", label: t("nav.kariyer"), desc: "Açık pozisyonlar", icon: Briefcase },
    { to: "/iletisim", label: t("nav.iletisim"), desc: "Kağıthane & Edirne OSB", icon: Building2 },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE7E0] bg-white/92 backdrop-blur-xl shadow-[0_4px_24px_-12px_rgba(0,58,32,0.12)]">
      {/* Top Info Bar — Deep Forest Green with Gold Accents */}
      <div className="hidden bg-forest-gradient text-white md:block border-b border-white/10">
        <div className="container-x flex h-9 items-center justify-between text-xs font-medium">
          <span className="flex items-center gap-2 text-white/90">
            <MapPin className="h-3.5 w-3.5 text-[#F5C400] shrink-0" />
            {t("header.address", COMPANY.address)}
          </span>
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#A7E3C3]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
              hilal.com.tr · 1986&apos;dan Beri
            </span>
            <a
              href={COMPANY.phoneHref}
              className="flex items-center gap-1.5 text-white hover:text-[#F5C400] transition-colors font-bold"
            >
              <Phone className="h-3.5 w-3.5 text-[#F5C400]" />
              <span>{t("header.phone", COMPANY.phone)}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header Bar — Mobile App Clean White Surface */}
      <div className="container-x flex h-[74px] items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* App-style green rounded menu button on mobile/tablet */}
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-xl bg-[#005A32] text-white shadow-sm lg:hidden hover:bg-[#004626] transition-all active:scale-95"
            onClick={() => setOpen(true)}
            aria-label="Menü"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src={logo}
              alt="Hilal Group"
              className="h-11 sm:h-12 w-auto transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>
        </div>

        {/* Desktop Pill Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="px-3.5 py-2 text-sm font-semibold text-[#234131] transition-all hover:text-[#005A32] hover:bg-[#EAF3ED] rounded-full"
              activeProps={{
                className:
                  "text-[#00381E] font-extrabold bg-[#F5C400] shadow-[0_4px_14px_-4px_rgba(245,196,0,0.65)] rounded-full hover:bg-[#F5C400]",
              }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        {/* Action Controls & Language Switcher (Matching Mobile App Top Right) */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher variant="header" className="hidden sm:inline-flex" />

          <Button
            asChild
            className="sheen-hover rounded-full bg-[#005A32] text-white hover:bg-[#004626] font-extrabold px-4 sm:px-5 h-10 shadow-sm border border-[#005A32] transition-all hover:shadow-md active:scale-95"
          >
            <Link to="/teklif-al" className="flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-[#F5C400]" />
              <span>{t("nav.teklifAl")}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* App-Style Slide-In Forest Green & White Navigation Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#002212]/60 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => setOpen(false)}
          />

          {/* Drawer Panel (Matches Video's Green Top + White List Drawer) */}
          <aside className="relative z-10 flex h-full w-[310px] max-w-[86vw] flex-col bg-[#F5F8F6] shadow-2xl animate-in slide-in-from-left duration-300 overflow-y-auto">
            {/* Deep Forest Green Drawer Header */}
            <div className="bg-forest-gradient p-5 text-white">
              <div className="flex items-center justify-between gap-2">
                <div className="rounded-xl bg-white px-3 py-1.5 shadow-sm">
                  <img src={logo} alt="Hilal Alüminyum" className="h-8 w-auto" />
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Menüyü Kapat"
                  className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-[#F5C400] hover:bg-white/20 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-xs font-bold tracking-wide text-[#A9D8BE]">
                Alüminyum Sistem &amp; Mühendislik
              </p>
              {/* Language Pills inside Green Header */}
              <LanguageSwitcher variant="mobile" />
            </div>

            {/* White Rounded Menu Items */}
            <nav className="flex-1 space-y-2 p-4">
              <Link
                to="/"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-2xl bg-white p-3.5 border border-[#DCE7E0] text-[#0D2218] transition-all hover:border-[#005A32]/40"
                activeProps={{
                  className:
                    "flex items-center gap-3 rounded-2xl bg-[#F5C400] p-3.5 border border-[#F5C400] text-[#00381E] shadow-gold",
                }}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#005A32]/10 text-[#005A32]">
                  <Home className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold leading-tight">Ana Sayfa</p>
                  <p className="text-[11px] opacity-75 truncate">Genel bakış &amp; hızlı erişim</p>
                </div>
                <ChevronRight className="h-4 w-4 opacity-50" />
              </Link>

              {navItems.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-2xl bg-white p-3.5 border border-[#DCE7E0] text-[#0D2218] transition-all hover:border-[#005A32]/40"
                  activeProps={{
                    className:
                      "flex items-center gap-3 rounded-2xl bg-[#F5C400] p-3.5 border border-[#F5C400] text-[#00381E] shadow-gold",
                  }}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#005A32]/10 text-[#005A32]">
                    <n.icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold leading-tight">{n.label}</p>
                    <p className="text-[11px] opacity-75 truncate">{n.desc}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 opacity-50" />
                </Link>
              ))}

              <div className="pt-2">
                <Link
                  to="/teklif-al"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#005A32] py-3.5 px-4 text-sm font-extrabold text-white shadow-md"
                >
                  <Sparkles className="h-4 w-4 text-[#F5C400]" />
                  {t("nav.teklifAl")}
                </Link>
              </div>
            </nav>
          </aside>
        </div>
      )}
    </header>
  );
}

function Footer() {
  const { t } = useLanguage();

  const navItems = [
    { to: "/profiller", label: t("nav.profiller") },
    { to: "/kataloglar", label: t("nav.kataloglar") },
    { to: "/hesaplama", label: t("nav.hesaplama") },
    { to: "/sertifikalar", label: t("nav.sertifikalar") },
    { to: "/haberler", label: t("nav.haberler") },
    { to: "/kariyer", label: t("nav.kariyer") },
    { to: "/iletisim", label: t("nav.iletisim") },
  ] as const;

  return (
    <footer className="relative overflow-hidden bg-forest-gradient text-graphite-foreground border-t border-[#0D7D4B]/40">
      <div className="pointer-events-none absolute -top-28 -right-24 h-72 w-72 rounded-full bg-[#F5C400]/10 blur-3xl" />

      <div className="container-x relative z-10 grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2 space-y-4">
          <div className="inline-flex items-center gap-3 rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 backdrop-blur">
            <img src={hilalMark} alt="Hilal Alüminyum" className="h-9 w-9 object-contain" />
            <div>
              <p className="font-display text-lg font-extrabold text-white leading-tight">Hilal Alüminyum</p>
              <p className="text-[11px] font-mono text-[#F5C400] uppercase tracking-wider">1986&apos;dan Beri</p>
            </div>
          </div>
          <p className="max-w-md text-sm text-[#CBE5D6] leading-relaxed">{t("footer.desc")}</p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="eyebrow mb-3">{t("footer.corporate")}</p>
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="block text-[#CBE5D6] hover:text-[#F5C400] hover:translate-x-1 transition-all"
            >
              {n.label}
            </Link>
          ))}
        </div>

        <div className="space-y-3 text-sm text-[#CBE5D6]">
          <p className="eyebrow mb-3">{t("footer.contact")}</p>
          <a href={COMPANY.phoneHref} className="flex gap-2.5 hover:text-[#F5C400] transition-colors">
            <Phone className="h-4 w-4 shrink-0 text-[#F5C400] mt-0.5" />
            <span>{COMPANY.phone}</span>
          </a>
          <a href={`mailto:${COMPANY.email}`} className="flex gap-2.5 hover:text-[#F5C400] transition-colors">
            <Mail className="h-4 w-4 shrink-0 text-[#F5C400] mt-0.5" />
            <span>{COMPANY.email}</span>
          </a>
          <a href={COMPANY.maps} target="_blank" rel="noreferrer" className="flex gap-2.5 hover:text-[#F5C400] transition-colors">
            <MapPin className="h-4 w-4 shrink-0 text-[#F5C400] mt-0.5" />
            <span>{t("header.address", COMPANY.address)}</span>
          </a>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#002D18]/60">
        <div className="container-x flex flex-wrap h-14 items-center justify-between gap-3 text-xs text-[#A9D5BC]">
          <span>
            © {new Date().getFullYear()} {t("footer.rights")}
          </span>
          <div className="flex items-center gap-3">
            <LanguageSwitcher variant="topbar" />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FloatingWhatsappButton() {
  const { data: activeWa } = useQuery({
    queryKey: ["public-whatsapp"],
    queryFn: () => getPublicActiveWhatsapp(),
    refetchInterval: 15000,
  });

  const isBusy = activeWa ? !activeWa.available : false;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();

    if (!activeWa || !activeWa.available || !activeWa.url) {
      toast.warning("Müşteri temsilcilerimiz şu anda meşguldür. Lütfen bizi telefonla arayınız: (0212) 224 25 70", {
        duration: 5000,
        action: {
          label: "Hemen Ara",
          onClick: () => {
            window.location.href = COMPANY.phoneHref;
          },
        },
      });
      return;
    }

    if (activeWa.id) {
      trackWhatsappClick({ data: { id: activeWa.id } }).catch(() => {});
    }

    window.open(activeWa.url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        type="button"
        onClick={handleClick}
        aria-label="WhatsApp"
        title={
          isBusy
            ? "Müşteri hatlarımız şu anda meşguldür"
            : activeWa?.label
            ? `WhatsApp: ${activeWa.label}`
            : "WhatsApp ile İletişime Geçin"
        }
        className={cn(
          "group relative grid h-15 w-15 place-items-center rounded-full text-white shadow-2xl transition-all duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 border-2 border-[#F5C400] cursor-pointer",
          isBusy
            ? "bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500"
            : "bg-forest-gradient hover:brightness-110 animate-hilal-glow focus-visible:ring-[#005A32]"
        )}
      >
        <MessageCircle className="h-6 w-6 text-[#F5C400] transition-transform group-hover:scale-110" />

        {isBusy ? (
          <span
            title="Hat Meşgul"
            className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-md ring-2 ring-white"
          >
            !
          </span>
        ) : (
          <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-80" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-[#22C55E] ring-2 ring-white" />
          </span>
        )}
      </button>
    </div>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const { dir } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col bg-background" dir={dir}>
      <ScrollProgressBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingWhatsappButton />
    </div>
  );
}

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <section className="container-x pt-6 pb-2">
      <div className="relative overflow-hidden rounded-3xl bg-forest-gradient px-6 py-12 sm:px-10 sm:py-16 text-white shadow-[0_20px_50px_-22px_rgba(0,58,32,0.5)] border border-[#0E7A49]/40">
        {/* Blueprint grid overlay + glow */}
        <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-35" />
        <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#F5C400]/15 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <span className="pill-yellow text-[11px] uppercase tracking-wider">{eyebrow}</span>
          <h1 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            {title}
          </h1>
          {text && <p className="mt-3.5 max-w-2xl text-sm sm:text-base text-[#C6E4D3] leading-relaxed">{text}</p>}
        </div>
      </div>
    </section>
  );
}
