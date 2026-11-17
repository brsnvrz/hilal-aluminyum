import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Menu, X, Phone, MapPin, Mail, MessageCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import logo from "@/assets/brand/hilal-group-logo.png";
import { useLanguage } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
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
  const { t, dir } = useLanguage();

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
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur shadow-xs">
      {/* Top Bar with Address & Phone - Hilal Green & Brand Yellow */}
      <div className="hidden bg-primary text-white md:block border-b border-primary-foreground/10 shadow-inner">
        <div className="container-x flex h-9 items-center justify-between text-xs font-medium">
          <span className="flex items-center gap-2 text-white/95">
            <MapPin className="h-3.5 w-3.5 text-brand-yellow shrink-0" />
            {t("header.address", COMPANY.address)}
          </span>
          <div className="flex items-center gap-5">
            <a href={COMPANY.phoneHref} className="flex items-center gap-1.5 text-white/95 hover:text-brand-yellow transition-colors font-semibold">
              <Phone className="h-3.5 w-3.5 text-brand-yellow" />
              <span>{t("header.phone", COMPANY.phone)}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="container-x flex h-20 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <img src={logo} alt="Hilal Group" className="h-12 w-auto" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="px-3 py-2 text-sm font-semibold text-foreground/85 transition-colors hover:text-primary hover:bg-primary/5 rounded-md"
              activeProps={{ className: "text-primary font-bold bg-primary/10 rounded-md" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        {/* Action Controls & Language Switcher */}
        <div className="flex items-center gap-2.5">
          {/* Main Language Switcher Dropdown */}
          <LanguageSwitcher variant="header" className="hidden sm:inline-flex" />

          {/* Quote Button */}
          <Button asChild className="hidden md:inline-flex shadow-xs font-bold bg-brand-yellow text-primary hover:bg-brand-yellow/90 border border-brand-yellow/50 px-5">
            <Link to="/teklif-al">{t("nav.teklifAl")}</Link>
          </Button>

          {/* Mobile Menu Button */}
          <button
            className="p-2 lg:hidden text-primary hover:bg-primary/10 transition-colors rounded-md"
            onClick={() => setOpen(!open)}
            aria-label="Menü"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <nav className="border-t border-border lg:hidden bg-background shadow-lg animate-in slide-in-from-top-2">
          <div className="container-x flex flex-col py-4 space-y-1">
            {navItems.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="py-2.5 px-3 text-sm font-medium rounded-md hover:bg-slate-100 text-slate-800 transition-colors"
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/teklif-al"
              onClick={() => setOpen(false)}
              className="mt-2 py-2.5 px-3 text-sm font-bold text-primary-foreground bg-primary rounded-md text-center shadow-xs"
            >
              {t("nav.teklifAl")}
            </Link>

            {/* Mobile Language Switcher Selector */}
            <LanguageSwitcher variant="mobile" />
          </div>
        </nav>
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
    <footer className="bg-graphite text-graphite-foreground">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-2xl font-extrabold text-white">Hilal Alüminyum</p>
          <p className="mt-3 max-w-md text-sm text-steel leading-relaxed">
            {t("footer.desc")}
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="eyebrow mb-3 text-brand-orange">{t("footer.corporate")}</p>
          {navItems.map((n) => (
            <Link key={n.to} to={n.to} className="block text-steel hover:text-white transition-colors">
              {n.label}
            </Link>
          ))}
        </div>
        <div className="space-y-3 text-sm text-steel">
          <p className="eyebrow mb-3 text-brand-orange">{t("footer.contact")}</p>
          <a href={COMPANY.phoneHref} className="flex gap-2 hover:text-white transition-colors">
            <Phone className="h-4 w-4 shrink-0 text-primary" />
            {COMPANY.phone}
          </a>
          <a href={`mailto:${COMPANY.email}`} className="flex gap-2 hover:text-white transition-colors">
            <Mail className="h-4 w-4 shrink-0 text-primary" />
            {COMPANY.email}
          </a>
          <a href={COMPANY.maps} target="_blank" rel="noreferrer" className="flex gap-2 hover:text-white transition-colors">
            <MapPin className="h-4 w-4 shrink-0 text-primary" />
            {t("header.address", COMPANY.address)}
          </a>
        </div>
      </div>
      <div className="border-t border-graphite-foreground/10">
        <div className="container-x flex h-14 items-center justify-between text-xs text-steel">
          <span>© {new Date().getFullYear()} {t("footer.rights")}</span>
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

    // If no active line or all lines are marked busy ("Meşgul")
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

    // Available line found: track click for load balancing and open WhatsApp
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
          "group relative grid h-14 w-14 place-items-center rounded-full text-white shadow-xl transition-all duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          isBusy
            ? "bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500"
            : "bg-[#25D366] hover:bg-[#20ba59] focus-visible:ring-[#25D366]"
        )}
      >
        <MessageCircle className="h-6 w-6 transition-transform group-hover:scale-105" />

        {isBusy ? (
          <span
            title="Hat Meşgul"
            className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-md ring-2 ring-white"
          >
            !
          </span>
        ) : (
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-green-500 ring-2 ring-white"></span>
          </span>
        )}
      </button>
    </div>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const { dir } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col" dir={dir}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingWhatsappButton />
    </div>
  );
}

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <section className="bg-graphite text-graphite-foreground">
      <div className="container-x py-16 md:py-20">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold md:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-steel">{text}</p>}
      </div>
    </section>
  );
}
