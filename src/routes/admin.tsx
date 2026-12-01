import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  LogOut,
  Trash2,
  Plus,
  Mail,
  Phone,
  Check,
  X,
  Shield,
  ShieldCheck,
  Lock,
  KeyRound,
  FileText,
  Newspaper,
  Layers,
  MessageCircle,
  ExternalLink,
  RefreshCw,
  Search,
  Send,
  Edit3,
  Clock,
  Globe2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  adminMe,
  adminLogin,
  adminVerify2Fa,
  adminLogout,
  adminDashboard,
  adminSetQuoteStatus,
  adminDeleteQuote,
  adminSavePost,
  adminDeletePost,
  adminSaveSector,
  adminReplyToQuote,
  adminChangePassword,
  adminRequestPasswordOtp,
  adminListEmails,
  adminDeleteEmail,
  adminRequestActionOtp,
  adminConfirmAddEmail,
  adminConfirmRemoveEmail,
  adminListWhatsapp,
  adminAddWhatsapp,
  adminDeleteWhatsapp,
  adminToggleWhatsapp,
  adminListBlockedIps,
  adminBlockIp,
  adminUnblockIp,
  adminListAuditLogs,
  validatePasswordStrength,
  type Post,
  type Sector,
  type Quote,
  type AdminEmail,
  type WaNumber,
  type BlockedIp,
  type SecurityAuditLog,
} from "@/lib/api.functions";
import { LANGUAGE_WHATSAPP_MAP } from "@/lib/whatsapp";
import logo from "@/assets/brand/hilal-group-logo.png";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Yönetim Paneli | Hilal Alüminyum" },
      { name: "description", content: "Hilal Alüminyum yönetim paneli." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

type AdminSection = "quotes" | "posts" | "sectors" | "contact" | "security";

function AdminPage() {
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["admin-me"], queryFn: () => adminMe() });

  if (me.isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F5F8F6] text-[#234131]">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-sm border border-[#DCE7E0]">
          <RefreshCw className="h-5 w-5 animate-spin text-[#005A32]" />
          <span className="text-sm font-semibold">Yönetim paneli yükleniyor…</span>
        </div>
      </div>
    );
  }

  return me.data?.username ? (
    <Dashboard currentUser={me.data} />
  ) : (
    <Login
      onDone={() => {
        qc.invalidateQueries({ queryKey: ["admin-me"] });
        qc.invalidateQueries({ queryKey: ["admin-dash"] });
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. GİRİŞ & 2FA DOĞRULAMA
// ─────────────────────────────────────────────────────────────────────────────
function Login({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const [requires2fa, setRequires2fa] = useState(false);
  const [tempToken, setTempToken] = useState("");
  const [emailHint, setEmailHint] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await adminLogin({ data: { username: username.trim(), password } });
      setBusy(false);
      if (res.ok) {
        toast.success(`Hoş geldiniz, ${res.name || res.username}`);
        onDone();
      } else if (res.requires2FA) {
        setRequires2fa(true);
        setTempToken(res.tempToken || "");
        setEmailHint(res.emailHint || "");
        setDevCode(res.devCode || null);
        toast.info("Doğrulama kodu e-posta adresinize gönderildi.");
      } else {
        toast.error(res.error || "Kullanıcı adı veya şifre hatalı.");
      }
    } catch (err: unknown) {
      setBusy(false);
      toast.error(err instanceof Error ? err.message : "Giriş yapılırken bir hata oluştu.");
    }
  }

  async function handleVerify2Fa(e: React.FormEvent) {
    e.preventDefault();
    if (otpCode.length !== 6) {
      toast.error("Lütfen 6 haneli doğrulama kodunu girin.");
      return;
    }
    setBusy(true);
    try {
      const res = await adminVerify2Fa({ data: { tempToken, code: otpCode.trim() } });
      setBusy(false);
      if (res.ok) {
        toast.success("Doğrulama başarılı.");
        onDone();
      } else {
        toast.error("Doğrulama kodu hatalı.");
      }
    } catch (err: unknown) {
      setBusy(false);
      toast.error(err instanceof Error ? err.message : "Doğrulama hatası.");
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F8F6] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link to="/" className="inline-block">
            <img src={logo} alt="Hilal Alüminyum" className="h-12 mx-auto" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-black text-[#0D2218]">Yönetim Paneli</h1>
            <p className="text-xs text-[#546B5E] mt-1">Hilal Alüminyum içerik ve talep yönetimi</p>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#DCE7E0] shadow-sm p-7 sm:p-8">
          {!requires2fa ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-user" className="text-xs font-bold text-[#234131]">
                  Kullanıcı Adı
                </Label>
                <Input
                  id="login-user"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder="admin"
                  className="rounded-xl h-11 bg-[#F9FBF9] border-[#DCE7E0]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-pass" className="text-xs font-bold text-[#234131]">
                  Şifre
                </Label>
                <Input
                  id="login-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="rounded-xl h-11 bg-[#F9FBF9] border-[#DCE7E0]"
                />
              </div>

              <Button
                type="submit"
                disabled={busy}
                className="w-full h-11 rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold shadow-sm cursor-pointer mt-2"
              >
                <Lock className="mr-2 h-4 w-4 text-[#F5C400]" />
                {busy ? "Giriş Yapılıyor..." : "Giriş Yap"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerify2Fa} className="space-y-4">
              <div className="rounded-xl bg-[#EAF4EE] border border-[#CBE4D5] p-3.5 text-xs text-[#00381E]">
                <p className="font-bold">İki Aşamalı Doğrulama (2FA)</p>
                <p className="mt-1 text-[#234131]">
                  <strong>{emailHint}</strong> adresine gönderilen 6 haneli kodu girin.
                </p>
                {devCode && (
                  <p className="mt-2 font-mono font-bold text-[#005A32]">
                    Geliştirme Kodu: {devCode}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="otp-2fa" className="text-xs font-bold text-[#234131]">
                  6 Haneli Kod
                </Label>
                <Input
                  id="otp-2fa"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  maxLength={6}
                  placeholder="000000"
                  className="rounded-xl h-11 text-center font-mono text-lg tracking-widest bg-[#F9FBF9]"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setRequires2fa(false);
                    setOtpCode("");
                  }}
                  className="rounded-xl h-11 cursor-pointer"
                >
                  Geri
                </Button>
                <Button
                  type="submit"
                  disabled={busy}
                  className="flex-1 h-11 rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
                >
                  {busy ? "Doğrulanıyor..." : "Doğrula ve Giriş Yap"}
                </Button>
              </div>
            </form>
          )}
        </div>

        <div className="text-center">
          <Link to="/" className="text-xs font-semibold text-[#546B5E] hover:text-[#005A32] transition-colors">
            ← Web Sitesine Dön
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. ANA YÖNETİM PANELİ (Sade, Göz Yormayan, Hilal Temalı)
// ─────────────────────────────────────────────────────────────────────────────
function Dashboard({
  currentUser,
}: {
  currentUser: { username: string | null; name: string | null; email: string | null };
}) {
  const qc = useQueryClient();
  const [section, setSection] = useState<AdminSection>("quotes");

  const dash = useQuery({
    queryKey: ["admin-dash"],
    queryFn: () => adminDashboard(),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-dash"] });
    qc.invalidateQueries({ queryKey: ["admin-emails"] });
    qc.invalidateQueries({ queryKey: ["admin-wa"] });
    qc.invalidateQueries({ queryKey: ["admin-ips"] });
    qc.invalidateQueries({ queryKey: ["admin-logs"] });
  };

  const handleLogout = async () => {
    await adminLogout();
    qc.invalidateQueries({ queryKey: ["admin-me"] });
    toast.success("Çıkış yapıldı.");
  };

  const data = (dash.data ?? {}) as {
    quotes?: Quote[];
    posts?: Post[];
    sectors?: Sector[];
    whatsapp?: WaNumber[];
  };

  const quotes = data.quotes ?? [];
  const posts = data.posts ?? [];
  const sectors = data.sectors ?? [];
  const whatsappList = data.whatsapp ?? [];

  const newQuotesCount = quotes.filter((q) => q.status === "yeni").length;
  const activeWaCount = whatsappList.filter((w) => w.available).length;

  const menuItems: { id: AdminSection; label: string; icon: typeof FileText; badge?: number | undefined }[] = [
    { id: "quotes", label: "Teklif & Pencere Talepleri", icon: FileText, badge: newQuotesCount || undefined },
    { id: "posts", label: "Haberler & Duyurular", icon: Newspaper },
    { id: "sectors", label: "Sektörler & Ürünler", icon: Layers },
    { id: "contact", label: "WhatsApp & E-posta", icon: MessageCircle },
    { id: "security", label: "Güvenlik & Şifre", icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#F5F8F6] text-[#0D2218]">
      {/* Üst Çubuk */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#DCE7E0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logo} alt="Hilal Alüminyum" className="h-9 w-auto" />
            </Link>
            <span className="hidden sm:inline-block h-5 w-px bg-[#DCE7E0]" />
            <span className="hidden sm:inline-block text-xs font-bold text-[#005A32] bg-[#EAF4EE] px-2.5 py-1 rounded-full">
              Yönetim Paneli
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden md:inline-block text-xs font-medium text-[#546B5E]">
              {currentUser.name || currentUser.username}
            </span>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-xl border-[#DCE7E0] text-[#234131] hover:bg-[#EAF4EE] hover:text-[#005A32]"
            >
              <Link to="/">
                <ExternalLink className="h-3.5 w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Siteyi Gör</span>
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="rounded-xl border-[#DCE7E0] text-[#546B5E] hover:bg-red-50 hover:text-red-700 hover:border-red-200 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 sm:mr-1.5" />
              <span className="hidden sm:inline">Çıkış</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
        {/* Özet KPI Kartları */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Teklif & Pencere Talepleri"
            value={quotes.length}
            sub={newQuotesCount > 0 ? `${newQuotesCount} yeni talep` : "Tüm talepler incelendi"}
            highlight={newQuotesCount > 0}
          />
          <StatCard
            label="Haberler & Duyurular"
            value={posts.length}
            sub={`${posts.filter((p) => p.status === "yayında").length} yayında`}
          />
          <StatCard label="Sektörler & Ürünler" value={sectors.length} sub="Aktif ürün serileri" />
          <StatCard label="WhatsApp Hatları" value={activeWaCount} sub="Dil bazlı yönlendirme aktif" />
        </div>

        {/* Mobil Yatay Menü */}
        <div className="flex lg:hidden gap-2 overflow-x-auto pb-1">
          {menuItems.map((m) => {
            const active = section === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSection(m.id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold whitespace-nowrap border transition-all cursor-pointer",
                  active
                    ? "bg-[#005A32] text-white border-[#005A32] shadow-sm"
                    : "bg-white text-[#234131] border-[#DCE7E0]"
                )}
              >
                <m.icon className={cn("h-4 w-4", active ? "text-[#F5C400]" : "text-[#005A32]")} />
                <span>{m.label}</span>
                {m.badge ? (
                  <span className="rounded-full bg-[#F5C400] text-[#00381E] px-1.5 py-0.5 text-[10px] font-black">
                    {m.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Ana İçerik Düzeni: Sol Kenar Menü + Sağ İçerik */}
        <div className="grid gap-6 lg:grid-cols-[248px_1fr] items-start">
          {/* Desktop Kenar Menüsü */}
          <aside className="hidden lg:block sticky top-22 rounded-2xl bg-white border border-[#DCE7E0] p-3 space-y-1">
            {menuItems.map((m) => {
              const active = section === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSection(m.id)}
                  className={cn(
                    "w-full flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-all cursor-pointer",
                    active
                      ? "bg-[#005A32] text-white shadow-sm"
                      : "text-[#234131] hover:bg-[#F1F7F3] hover:text-[#005A32]"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <m.icon className={cn("h-4 w-4 shrink-0", active ? "text-[#F5C400]" : "text-[#005A32]")} />
                    <span className="truncate">{m.label}</span>
                  </span>
                  {m.badge ? (
                    <span className="rounded-full bg-[#F5C400] text-[#00381E] px-2 py-0.5 text-[11px] font-black shrink-0">
                      {m.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </aside>

          {/* Aktif Bölüm */}
          <main className="min-w-0 space-y-6">
            {dash.isLoading ? (
              <div className="rounded-2xl bg-white border border-[#DCE7E0] p-12 text-center text-sm text-[#546B5E]">
                Veriler yükleniyor…
              </div>
            ) : (
              <>
                {section === "quotes" && <QuotesSection quotes={quotes} onRefresh={refresh} />}
                {section === "posts" && <PostsSection posts={posts} onRefresh={refresh} />}
                {section === "sectors" && <SectorsSection sectors={sectors} onRefresh={refresh} />}
                {section === "contact" && <ContactSettingsSection onRefresh={refresh} />}
                {section === "security" && <SecuritySection />}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  highlight = false,
}: {
  label: string;
  value: number;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl p-5 border transition-colors",
        highlight ? "bg-[#FFFDF5] border-[#F5C400]/70" : "bg-white border-[#DCE7E0]"
      )}
    >
      <p className="text-xs font-semibold text-[#546B5E]">{label}</p>
      <p className="mt-1.5 font-display text-3xl font-black text-[#0D2218] tabular-nums">{value}</p>
      <p className={cn("mt-1 text-xs font-medium", highlight ? "text-[#9A6F00]" : "text-[#546B5E]")}>{sub}</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. TEKLİF & PENCERE TALEPLERİ
// ─────────────────────────────────────────────────────────────────────────────
function QuotesSection({ quotes, onRefresh }: { quotes: Quote[]; onRefresh: () => void }) {
  const [filter, setFilter] = useState<"tumu" | "yeni" | "işlemde" | "tamamlandı">("tumu");
  const [query, setQuery] = useState("");

  const filtered = quotes.filter((q) => {
    if (filter !== "tumu" && q.status !== filter) return false;
    if (query.trim()) {
      const s = query.toLowerCase();
      return (
        q.name.toLowerCase().includes(s) ||
        (q.company || "").toLowerCase().includes(s) ||
        (q.product || "").toLowerCase().includes(s) ||
        q.email.toLowerCase().includes(s)
      );
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-[#DCE7E0] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#0D2218]">Teklif &amp; Pencere Talepleri</h2>
          <p className="text-xs text-[#546B5E]">
            Genel teklif formu ve otomatik pencere talep sisteminden gelen tüm başvurular.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[#546B5E] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ad, firma veya ürün ara..."
              className="pl-8 h-9 w-52 rounded-xl text-xs bg-[#F9FBF9] border-[#DCE7E0]"
            />
          </div>
          <div className="flex rounded-xl bg-[#F1F7F3] p-1 border border-[#DCE7E0]">
            {(
              [
                { id: "tumu", label: "Tümü" },
                { id: "yeni", label: "Yeni" },
                { id: "işlemde", label: "İşlemde" },
                { id: "tamamlandı", label: "Tamamlandı" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                  filter === f.id ? "bg-[#005A32] text-white" : "text-[#546B5E] hover:text-[#0D2218]"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DCE7E0] p-10 text-center text-sm text-[#546B5E]">
          Görüntülenecek talep bulunmuyor.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => (
            <QuoteCard key={q.id} q={q} onRefresh={onRefresh} />
          ))}
        </div>
      )}
    </div>
  );
}

function QuoteCard({ q, onRefresh }: { q: Quote; onRefresh: () => void }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [sending, setSending] = useState(false);

  const statusColor =
    q.status === "yeni"
      ? "bg-[#FFF7D6] text-[#8A6200] border-[#F5C400]/50"
      : q.status === "işlemde"
      ? "bg-[#EAF4EE] text-[#005A32] border-[#CBE4D5]"
      : "bg-slate-100 text-slate-600 border-slate-200";

  const handleStatus = async (status: "yeni" | "işlemde" | "tamamlandı") => {
    try {
      await adminSetQuoteStatus({ data: { id: q.id, status } });
      toast.success("Talep durumu güncellendi.");
      onRefresh();
    } catch {
      toast.error("Durum güncellenemedi.");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Bu teklif talebini silmek istediğinize emin misiniz?")) return;
    try {
      await adminDeleteQuote({ data: { id: q.id } });
      toast.success("Talep silindi.");
      onRefresh();
    } catch {
      toast.error("Silinemedi.");
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    setSending(true);
    try {
      await adminReplyToQuote({ data: { id: q.id, replyBody: replyBody.trim() } });
      toast.success("Yanıt e-postası gönderildi.");
      setReplyBody("");
      setReplyOpen(false);
      onRefresh();
    } catch {
      toast.error("Yanıt gönderilemedi.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#DCE7E0] p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display font-extrabold text-base text-[#0D2218]">{q.name}</h3>
            {q.company && <span className="text-xs text-[#546B5E]">· {q.company}</span>}
            <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize", statusColor)}>
              {q.status}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#546B5E]">
            <a href={`mailto:${q.email}`} className="inline-flex items-center gap-1 hover:text-[#005A32]">
              <Mail className="h-3.5 w-3.5" /> {q.email}
            </a>
            {q.phone && (
              <a href={`tel:${q.phone}`} className="inline-flex items-center gap-1 hover:text-[#005A32]">
                <Phone className="h-3.5 w-3.5" /> {q.phone}
              </a>
            )}
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {new Date(q.created_at).toLocaleString("tr-TR")}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["yeni", "işlemde", "tamamlandı"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => handleStatus(st)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer capitalize",
                q.status === st
                  ? "bg-[#005A32] text-white border-[#005A32]"
                  : "bg-[#F9FBF9] text-[#546B5E] border-[#DCE7E0] hover:border-[#005A32]/40"
              )}
            >
              {st}
            </button>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setReplyOpen((v) => !v)}
            className="h-7 rounded-lg text-xs border-[#DCE7E0] text-[#005A32] hover:bg-[#EAF4EE] cursor-pointer"
          >
            <Send className="h-3 w-3 mr-1" /> Yanıtla
          </Button>
          <button
            type="button"
            onClick={handleDelete}
            aria-label="Sil"
            className="p-1.5 rounded-lg text-[#546B5E] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {q.product && (
        <div className="rounded-xl bg-[#F5FAF7] border border-[#E2EFE7] px-3.5 py-2 text-xs font-bold text-[#005A32]">
          Ürün / Konu: {q.product}
        </div>
      )}

      {q.message && (
        <pre className="whitespace-pre-wrap font-sans text-xs text-[#234131] leading-relaxed bg-[#FAFCFA] rounded-xl p-3.5 border border-[#EDF3EF]">
          {q.message}
        </pre>
      )}

      {replyOpen && (
        <form onSubmit={handleSendReply} className="pt-2 border-t border-[#EDF3EF] space-y-2.5">
          <Textarea
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            rows={3}
            placeholder={`${q.name} için yanıt mesajınızı yazın...`}
            className="rounded-xl text-xs bg-[#F9FBF9] border-[#DCE7E0]"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setReplyOpen(false)} className="rounded-xl">
              Vazgeç
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={sending}
              className="rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
            >
              {sending ? "Gönderiliyor..." : "E-posta Gönder"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. HABERLER & DUYURULAR
// ─────────────────────────────────────────────────────────────────────────────
function PostsSection({ posts, onRefresh }: { posts: Post[]; onRefresh: () => void }) {
  const [editing, setEditing] = useState<Partial<Post> | null>(null);
  const [busy, setBusy] = useState(false);

  const openNew = () =>
    setEditing({
      title: "",
      slug: "",
      excerpt: "",
      body: "",
      image_url: "",
      category: "haber",
      status: "yayında",
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      const slug =
        (editing.slug || "").trim() ||
        (editing.title || "")
          .toLowerCase()
          .replace(/ğ/g, "g")
          .replace(/ü/g, "u")
          .replace(/ş/g, "s")
          .replace(/ı/g, "i")
          .replace(/ö/g, "o")
          .replace(/ç/g, "c")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

      await adminSavePost({
        data: {
          id: editing.id,
          slug,
          title: editing.title || "",
          excerpt: editing.excerpt || "",
          body: editing.body || "",
          image_url: editing.image_url || "",
          category: (editing.category as Post["category"]) || "haber",
          status: (editing.status as Post["status"]) || "yayında",
        },
      });
      toast.success("Haber kaydedildi.");
      setEditing(null);
      onRefresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Haber kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu haberi silmek istediğinize emin misiniz?")) return;
    try {
      await adminDeletePost({ data: { id } });
      toast.success("Haber silindi.");
      onRefresh();
    } catch {
      toast.error("Haber silinemedi.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-[#DCE7E0] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#0D2218]">Haberler &amp; Duyurular</h2>
          <p className="text-xs text-[#546B5E]">Web sitesinde yayınlanan haber ve duyuruları yönetin.</p>
        </div>
        <Button
          type="button"
          onClick={openNew}
          className="rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-1.5 text-[#F5C400]" />
          Yeni Haber Ekle
        </Button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="rounded-2xl bg-white border border-[#005A32]/30 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-base text-[#0D2218]">
              {editing.id ? "Haberi Düzenle" : "Yeni Haber / Duyuru"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-lg text-[#546B5E] hover:bg-[#F1F7F3] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-[#234131]">Başlık *</Label>
              <Input
                required
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-[#234131]">URL (Slug)</Label>
              <Input
                value={editing.slug || ""}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="otomatik-olusturulur"
                className="rounded-xl font-mono text-xs bg-[#F9FBF9] border-[#DCE7E0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-[#234131]">Görsel URL</Label>
              <Input
                value={editing.image_url || ""}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                placeholder="https://..."
                className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-[#234131]">Yayın Durumu</Label>
              <select
                value={editing.status || "yayında"}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as Post["status"] })}
                className="w-full h-10 rounded-xl border border-[#DCE7E0] bg-[#F9FBF9] px-3 text-sm"
              >
                <option value="yayında">Yayında</option>
                <option value="taslak">Taslak</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#234131]">Kısa Özet</Label>
            <Input
              value={editing.excerpt || ""}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#234131]">İçerik</Label>
            <Textarea
              rows={5}
              value={editing.body || ""}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
              className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)} className="rounded-xl">
              İptal
            </Button>
            <Button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
            >
              {busy ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {posts.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl bg-white border border-[#DCE7E0] p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                    p.status === "yayında" ? "bg-[#EAF4EE] text-[#005A32]" : "bg-slate-100 text-slate-600"
                  )}
                >
                  {p.status === "yayında" ? "Yayında" : "Taslak"}
                </span>
                <span className="text-[11px] text-[#546B5E]">
                  {new Date(p.published_at).toLocaleDateString("tr-TR")}
                </span>
              </div>
              <h3 className="font-display font-bold text-sm text-[#0D2218] truncate">{p.title}</h3>
              <p className="text-xs text-[#546B5E] line-clamp-1">{p.excerpt}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditing(p)}
                className="rounded-xl border-[#DCE7E0] text-[#234131] hover:bg-[#EAF4EE] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5 mr-1" /> Düzenle
              </Button>
              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                aria-label="Sil"
                className="p-2 rounded-xl text-[#546B5E] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. SEKTÖRLER & ÜRÜNLER
// ─────────────────────────────────────────────────────────────────────────────
function SectorsSection({ sectors, onRefresh }: { sectors: Sector[]; onRefresh: () => void }) {
  const [editing, setEditing] = useState<Partial<Sector> | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      await adminSaveSector({
        data: {
          id: editing.id,
          slug: editing.id ? undefined : editing.slug || undefined,
          title: editing.title || "",
          summary: editing.summary || "",
          body: editing.body || "",
          image_url: editing.image_url || "",
        },
      });
      toast.success("Sektör kaydedildi.");
      setEditing(null);
      onRefresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Sektör kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-[#DCE7E0] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#0D2218]">Sektörler &amp; Ürün Serileri</h2>
          <p className="text-xs text-[#546B5E]">Profillerimiz sayfasında listelenen sektör içeriklerini düzenleyin.</p>
        </div>
        <Button
          type="button"
          onClick={() => setEditing({ title: "", slug: "", summary: "", body: "", image_url: "" })}
          className="rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-1.5 text-[#F5C400]" />
          Yeni Sektör Ekle
        </Button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="rounded-2xl bg-white border border-[#005A32]/30 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-base text-[#0D2218]">
              {editing.id ? "Sektörü Düzenle" : "Yeni Sektör Ekle"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-lg text-[#546B5E] hover:bg-[#F1F7F3] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-[#234131]">Sektör Başlığı *</Label>
              <Input
                required
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
              />
            </div>
            {!editing.id && (
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#234131]">URL (Slug) *</Label>
                <Input
                  required
                  value={editing.slug || ""}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="ornek-sektor"
                  className="rounded-xl font-mono text-xs bg-[#F9FBF9] border-[#DCE7E0]"
                />
              </div>
            )}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-bold text-[#234131]">Görsel URL</Label>
              <Input
                value={editing.image_url || ""}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#234131]">Özet</Label>
            <Input
              value={editing.summary || ""}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#234131]">Detaylı Açıklama</Label>
            <Textarea
              rows={4}
              value={editing.body || ""}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
              className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)} className="rounded-xl">
              İptal
            </Button>
            <Button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
            >
              {busy ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </div>
        </form>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {sectors.map((s) => (
          <div key={s.id} className="rounded-2xl bg-white border border-[#DCE7E0] p-5 flex flex-col justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-bold text-[#005A32]">/{s.slug}</p>
              <h3 className="font-display font-extrabold text-base text-[#0D2218] mt-0.5">{s.title}</h3>
              <p className="text-xs text-[#546B5E] mt-1 line-clamp-2">{s.summary}</p>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditing(s)}
                className="rounded-xl border-[#DCE7E0] text-[#234131] hover:bg-[#EAF4EE] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5 mr-1" /> Düzenle
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. WHATSAPP & E-POSTA AYARLARI
// ─────────────────────────────────────────────────────────────────────────────
function ContactSettingsSection({ onRefresh }: { onRefresh: () => void }) {
  const waQ = useQuery({ queryKey: ["admin-wa"], queryFn: () => adminListWhatsapp() });
  const emailQ = useQuery({ queryKey: ["admin-emails"], queryFn: () => adminListEmails() });

  const [phone, setPhone] = useState("");
  const [label, setLabel] = useState("");
  const [waBusy, setWaBusy] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [otpAction, setOtpAction] = useState<"add-email" | "remove-email" | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [emailBusy, setEmailBusy] = useState(false);

  const waList = waQ.data ?? [];
  const emails = emailQ.data ?? [];

  const handleAddWa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setWaBusy(true);
    try {
      await adminAddWhatsapp({ data: { phone: phone.trim(), label: label.trim() } });
      setPhone("");
      setLabel("");
      toast.success("WhatsApp hattı eklendi.");
      onRefresh();
    } catch {
      toast.error("WhatsApp hattı eklenemedi.");
    } finally {
      setWaBusy(false);
    }
  };

  const handleToggleWa = async (w: WaNumber) => {
    try {
      await adminToggleWhatsapp({ data: { id: w.id, available: !w.available } });
      toast.success(w.available ? "Hat pasif yapıldı." : "Hat aktif yapıldı.");
      onRefresh();
    } catch {
      toast.error("Durum değiştirilemedi.");
    }
  };

  const handleDeleteWa = async (id: number) => {
    if (!confirm("Bu WhatsApp numarasını silmek istiyor musunuz?")) return;
    try {
      await adminDeleteWhatsapp({ data: { id } });
      toast.success("WhatsApp hattı silindi.");
      onRefresh();
    } catch {
      toast.error("Silinemedi.");
    }
  };

  const handleRequestAddEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    const verifyVia = emails[0]?.email || "nevruzbaris@gmail.com";
    setEmailBusy(true);
    try {
      const res = await adminRequestActionOtp({
        data: { action: "add-email", verifyVia, payload: { email: newEmail.trim() } },
      });
      setOtpAction("add-email");
      setDevOtp(res.devCode ?? null);
      toast.info(`Onay kodu ${verifyVia} adresine gönderildi.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Onay kodu gönderilemedi.");
    } finally {
      setEmailBusy(false);
    }
  };

  const handleConfirmEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6 || !otpAction) return;
    setEmailBusy(true);
    try {
      if (otpAction === "add-email") {
        await adminConfirmAddEmail({ data: { code: otpCode } });
        toast.success("Bildirim e-postası eklendi.");
        setNewEmail("");
      } else {
        await adminConfirmRemoveEmail({ data: { code: otpCode } });
        toast.success("Bildirim e-postası kaldırıldı.");
      }
      setOtpAction(null);
      setOtpCode("");
      setDevOtp(null);
      onRefresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Kod doğrulanamadı.");
    } finally {
      setEmailBusy(false);
    }
  };

  const handleDeleteEmail = async (id: number) => {
    if (!confirm("Bu bildirim e-postasını silmek istiyor musunuz?")) return;
    try {
      await adminDeleteEmail({ data: { id } });
      toast.success("E-posta silindi.");
      onRefresh();
    } catch {
      toast.error("Silinemedi.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Dil Bazlı WhatsApp Özeti */}
      <div className="rounded-2xl bg-white border border-[#DCE7E0] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Globe2 className="h-5 w-5 text-[#005A32]" />
          <div>
            <h2 className="font-display text-base font-extrabold text-[#0D2218]">
              Dil Bazlı Otomatik WhatsApp Yönlendirmesi
            </h2>
            <p className="text-xs text-[#546B5E]">
              Ziyaretçiler sitenin dilini değiştirdiğinde WhatsApp butonu otomatik bu numaralara yönlendirir.
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(["tr", "en", "ar", "ru"] as const).map((lang) => {
            const item = LANGUAGE_WHATSAPP_MAP[lang];
            return (
              <div key={lang} className="rounded-xl bg-[#F5FAF7] border border-[#DCE7E0] p-3.5">
                <span className="font-mono text-[10px] font-extrabold uppercase text-[#005A32] bg-white px-2 py-0.5 rounded border border-[#DCE7E0]">
                  {lang.toUpperCase()}
                </span>
                <p className="font-bold text-sm text-[#0D2218] mt-2">{item.displayPhone}</p>
                <p className="text-[11px] text-[#546B5E] truncate">{item.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Türkçe WhatsApp Hatları */}
      <div className="rounded-2xl bg-white border border-[#DCE7E0] p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-extrabold text-[#0D2218]">WhatsApp Hat Yönetimi (TR)</h2>
          <p className="text-xs text-[#546B5E]">Türkçe ziyaretçiler için aktif WhatsApp hatlarını yönetin.</p>
        </div>

        <form onSubmit={handleAddWa} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3">
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="905512135718"
            required
            className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
          />
          <Input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Hat etiketi (örn: Satış Hattı)"
            className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
          />
          <Button
            type="submit"
            disabled={waBusy}
            className="rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-1 text-[#F5C400]" /> Ekle
          </Button>
        </form>

        <div className="space-y-2">
          {waList.map((w) => (
            <div
              key={w.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F9FBF9] border border-[#E5EEE8] px-4 py-3"
            >
              <div>
                <p className="font-mono text-sm font-bold text-[#0D2218]">+{w.phone}</p>
                <p className="text-xs text-[#546B5E]">
                  {w.label || "WhatsApp Hattı"} · {w.click_count ?? 0} tıklama
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleWa(w)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-bold cursor-pointer transition-colors",
                    w.available ? "bg-[#EAF4EE] text-[#005A32]" : "bg-slate-200 text-slate-600"
                  )}
                >
                  {w.available ? "Aktif" : "Pasif"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteWa(w.id)}
                  className="p-1.5 rounded-lg text-[#546B5E] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bildirim E-postaları */}
      <div className="rounded-2xl bg-white border border-[#DCE7E0] p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-extrabold text-[#0D2218]">Bildirim E-posta Adresleri</h2>
          <p className="text-xs text-[#546B5E]">Yeni teklif ve pencere taleplerinin iletildiği e-posta adresleri.</p>
        </div>

        <form onSubmit={handleRequestAddEmail} className="flex flex-wrap gap-3">
          <Input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="yeni@hilal.com.tr"
            className="flex-1 min-w-[220px] rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
          />
          <Button
            type="submit"
            disabled={emailBusy}
            className="rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-1 text-[#F5C400]" /> E-posta Ekle
          </Button>
        </form>

        {otpAction && (
          <form onSubmit={handleConfirmEmailOtp} className="rounded-xl bg-[#EAF4EE] border border-[#CBE4D5] p-4 space-y-3">
            <p className="text-xs font-bold text-[#00381E]">
              6 Haneli Onay Kodunu Girin {devOtp ? `(Kod: ${devOtp})` : ""}
            </p>
            <div className="flex gap-2">
              <Input
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                placeholder="000000"
                className="w-36 font-mono text-center rounded-xl bg-white"
              />
              <Button type="submit" disabled={emailBusy} className="rounded-xl bg-[#005A32] text-white font-bold">
                Onayla
              </Button>
              <Button type="button" variant="outline" onClick={() => setOtpAction(null)} className="rounded-xl">
                İptal
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {emails.map((em: AdminEmail) => (
            <div
              key={em.id}
              className="flex items-center justify-between rounded-xl bg-[#F9FBF9] border border-[#E5EEE8] px-4 py-3"
            >
              <span className="text-sm font-medium text-[#0D2218] flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#005A32]" /> {em.email}
              </span>
              <button
                type="button"
                onClick={() => handleDeleteEmail(em.id)}
                className="p-1.5 rounded-lg text-[#546B5E] hover:text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. GÜVENLİK & ŞİFRE YÖNETİMİ
// ─────────────────────────────────────────────────────────────────────────────
function SecuritySection() {
  const qc = useQueryClient();
  const ipsQ = useQuery({ queryKey: ["admin-ips"], queryFn: () => adminListBlockedIps() });
  const logsQ = useQuery({ queryKey: ["admin-logs"], queryFn: () => adminListAuditLogs() });

  // Şifre değiştirme
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  // IP engelleme
  const [ipAddr, setIpAddr] = useState("");
  const [ipReason, setIpReason] = useState("");
  const [ipBusy, setIpBusy] = useState(false);

  const strength = validatePasswordStrength(newPassword);

  const handleRequestPwOtp = async () => {
    if (!oldPassword) {
      toast.error("Önce mevcut şifrenizi girin.");
      return;
    }
    setPwBusy(true);
    try {
      const res = await adminRequestPasswordOtp({ data: { oldPassword } });
      setOtpRequested(true);
      setDevOtp(res.devCode ?? null);
      toast.info(`Onay kodu ${res.email} adresine gönderildi.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Onay kodu gönderilemedi.");
    } finally {
      setPwBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwBusy(true);
    try {
      await adminChangePassword({
        data: { oldPassword, newPassword, confirmPassword, code: otpCode.trim() },
      });
      toast.success("Şifreniz başarıyla güncellendi.");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setOtpCode("");
      setOtpRequested(false);
      setDevOtp(null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Şifre değiştirilemedi.");
    } finally {
      setPwBusy(false);
    }
  };

  const handleBlockIp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipAddr.trim() || !ipReason.trim()) return;
    setIpBusy(true);
    try {
      await adminBlockIp({ data: { ip: ipAddr.trim(), reason: ipReason.trim() } });
      toast.success("IP adresi engellendi.");
      setIpAddr("");
      setIpReason("");
      qc.invalidateQueries({ queryKey: ["admin-ips"] });
      qc.invalidateQueries({ queryKey: ["admin-logs"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "IP engellenemedi.");
    } finally {
      setIpBusy(false);
    }
  };

  const handleUnblockIp = async (id: number) => {
    try {
      await adminUnblockIp({ data: { id } });
      toast.success("IP engeli kaldırıldı.");
      qc.invalidateQueries({ queryKey: ["admin-ips"] });
    } catch {
      toast.error("İşlem başarısız.");
    }
  };

  const blockedIps = (ipsQ.data ?? []).filter((x: BlockedIp) => x.is_active);
  const logs = (logsQ.data ?? []).slice(0, 15);

  return (
    <div className="space-y-6">
      {/* Şifre Değiştir */}
      <div className="rounded-2xl bg-white border border-[#DCE7E0] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[#005A32]" />
          <div>
            <h2 className="font-display text-base font-extrabold text-[#0D2218]">Yönetici Şifresini Değiştir</h2>
            <p className="text-xs text-[#546B5E]">E-posta doğrulaması ile güvenli şifre güncelleme.</p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs font-bold text-[#234131]">Mevcut Şifre</Label>
            <div className="flex gap-2">
              <Input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
                className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
              />
              <Button
                type="button"
                variant="outline"
                disabled={pwBusy}
                onClick={handleRequestPwOtp}
                className="rounded-xl border-[#005A32]/30 text-[#005A32] hover:bg-[#EAF4EE] whitespace-nowrap cursor-pointer"
              >
                Onay Kodu İste
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#234131]">Yeni Şifre</Label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#234131]">Yeni Şifre (Tekrar)</Label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
            />
          </div>

          {newPassword && (
            <div className="sm:col-span-2 flex flex-wrap gap-2 text-[11px]">
              {[
                { ok: strength.rules.minLength, label: "En az 8 karakter" },
                { ok: strength.rules.hasUpper, label: "Büyük harf" },
                { ok: strength.rules.hasLower, label: "Küçük harf" },
                { ok: strength.rules.hasNumber, label: "Rakam" },
                { ok: strength.rules.hasSpecial, label: "Özel karakter" },
              ].map((r) => (
                <span
                  key={r.label}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold",
                    r.ok ? "bg-[#EAF4EE] text-[#005A32]" : "bg-slate-100 text-slate-500"
                  )}
                >
                  {r.ok && <Check className="h-3 w-3" />} {r.label}
                </span>
              ))}
            </div>
          )}

          {otpRequested && (
            <div className="sm:col-span-2 space-y-1.5">
              <Label className="text-xs font-bold text-[#005A32]">
                6 Haneli E-posta Onay Kodu {devOtp ? `(Geliştirme Kodu: ${devOtp})` : ""}
              </Label>
              <Input
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                required
                placeholder="000000"
                className="w-44 font-mono text-center rounded-xl bg-[#F9FBF9]"
              />
            </div>
          )}

          <div className="sm:col-span-2">
            <Button
              type="submit"
              disabled={pwBusy || !otpRequested}
              className="rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 mr-1.5 text-[#F5C400]" />
              {pwBusy ? "Güncelleniyor..." : "Şifreyi Güncelle"}
            </Button>
          </div>
        </form>
      </div>

      {/* IP Engelleme */}
      <div className="rounded-2xl bg-white border border-[#DCE7E0] p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-extrabold text-[#0D2218]">IP Erişim Kontrolü</h2>
          <p className="text-xs text-[#546B5E]">Şüpheli IP adreslerini engelleyin veya engeli kaldırın.</p>
        </div>

        <form onSubmit={handleBlockIp} className="grid sm:grid-cols-[1fr_1.5fr_auto] gap-3">
          <Input
            value={ipAddr}
            onChange={(e) => setIpAddr(e.target.value)}
            placeholder="IP adresi (örn: 192.168.1.10)"
            required
            className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0] font-mono text-xs"
          />
          <Input
            value={ipReason}
            onChange={(e) => setIpReason(e.target.value)}
            placeholder="Engelleme nedeni"
            required
            className="rounded-xl bg-[#F9FBF9] border-[#DCE7E0]"
          />
          <Button
            type="submit"
            disabled={ipBusy}
            className="rounded-xl bg-[#005A32] hover:bg-[#004626] text-white font-bold cursor-pointer"
          >
            Engelle
          </Button>
        </form>

        {blockedIps.length === 0 ? (
          <p className="text-xs text-[#546B5E]">Şu anda engelli IP adresi bulunmuyor.</p>
        ) : (
          <div className="space-y-2">
            {blockedIps.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-xl bg-[#F9FBF9] border border-[#E5EEE8] px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-[#0D2218]">{b.ip_address}</span>
                  <span className="text-[#546B5E] ml-2">— {b.reason}</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleUnblockIp(b.id)}
                  className="h-7 rounded-lg text-xs cursor-pointer"
                >
                  Engeli Kaldır
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Son İşlem Kayıtları */}
      <div className="rounded-2xl bg-white border border-[#DCE7E0] p-6 space-y-3">
        <h2 className="font-display text-base font-extrabold text-[#0D2218]">Son İşlem Kayıtları</h2>
        {logs.length === 0 ? (
          <p className="text-xs text-[#546B5E]">Henüz kayıt bulunmuyor.</p>
        ) : (
          <div className="divide-y divide-[#EDF3EF]">
            {logs.map((log: SecurityAuditLog) => (
              <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="font-bold text-[#0D2218]">{log.details}</span>
                  <span className="text-[#546B5E] ml-2">({log.username} · {log.ip_address})</span>
                </div>
                <span className="text-[11px] text-[#546B5E]">
                  {new Date(log.created_at).toLocaleString("tr-TR")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
