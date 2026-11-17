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
  ChevronDown,
  ChevronUp,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  Lock,
  KeyRound,
  FileText,
  Briefcase,
  AlertTriangle,
  Clock,
  Eye,
  CheckCircle2,
  XCircle,
  RotateCcw,
  RefreshCw,
  Search,
  Sliders,
  Layers,
  Sparkles,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  adminMe,
  adminLogin,
  adminVerify2Fa,
  adminLogout,
  adminDashboard,
  adminSetQuoteStatus,
  adminDeleteQuote,
  adminSavePost,
  adminReviewPost,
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
  adminConfirmAddWhatsapp,
  adminConfirmRemoveWhatsapp,
  adminListUsers,
  adminSaveUser,
  adminDeleteUser,
  adminToggleUser2Fa,
  adminListBlockedIps,
  adminBlockIp,
  adminUnblockIp,
  adminListAuditLogs,
  adminSaveJob,
  adminToggleJob,
  adminDeleteJob,
  adminSetApplicationStatus,
  adminDeleteJobApplication,
  adminListSecurityScores,
  adminUpdateSecurityScore,
  adminListPendingApprovals,
  adminResolvePendingApproval,
  adminListNotifications,
  adminMarkNotificationRead,
  adminClearNotifications,
  validatePasswordStrength,
  type Post,
  type Sector,
  type AdminEmail,
  type WaNumber,
  type UserRole,
  type AdminUser,
  type JobPosition,
  type JobApplication,
  type BlockedIp,
  type SecurityAuditLog,
  type SecurityScore,
  type PendingApproval,
  type AdminNotification,
} from "@/lib/api.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Yönetim Paneli | Hilal Alüminyum" },
      { name: "description", content: "Hilal Alüminyum rol tabanlı yönetim ve güvenlik paneli." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const ROLE_INFO: Record<
  UserRole,
  { label: string; badge: string; color: string; desc: string }
> = {
  super_admin: {
    label: "Süper Admin",
    badge: "Sistem Yöneticisi & Yazılımcı",
    color: "bg-red-500/15 text-red-600 border-red-200 dark:border-red-900",
    desc: "Tüm sistem ayarlarına, veritabanına, güvenlik kurallarına ve kullanıcı yetkilerine tam erişim.",
  },
  corporate_communications: {
    label: "Kurumsal İletişim Müdürü",
    badge: "Kurumsal İletişim",
    color: "bg-blue-500/15 text-blue-600 border-blue-200 dark:border-blue-900",
    desc: "Haber, basın bülteni ve duyuru ekleyebilir, yayına alabilir ve içerikleri onaylayabilir.",
  },
  marketing_content: {
    label: "Pazarlama / İçerik Uzmanı",
    badge: "Pazarlama & İçerik",
    color: "bg-emerald-500/15 text-emerald-600 border-emerald-200 dark:border-emerald-900",
    desc: "Ürün ve sektör sayfalarını düzenleyebilir, blog yazıları girebilir (onay almadan yayımlayamaz).",
  },
  hr_manager: {
    label: "İK Sorumlusu",
    badge: "İnsan Kaynakları",
    color: "bg-amber-500/15 text-amber-600 border-amber-200 dark:border-amber-900",
    desc: "Yalnızca 'Kariyer / Açık Pozisyonlar' modülünü ve gelen iş başvurularını yönetebilir.",
  },
};

function AdminPage() {
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["admin-me"], queryFn: () => adminMe() });

  if (me.isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-graphite text-steel">
        <div className="flex items-center gap-3">
          <RefreshCw className="h-5 w-5 animate-spin text-primary" />
          <span>Yönetim paneli yükleniyor…</span>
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
// 1. GİRİŞ VE 2FA DOĞRULAMA (Login & Two-Factor Authentication)
// ─────────────────────────────────────────────────────────────────────────────
function Login({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  // 2FA state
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
        toast.info("İki aşamalı doğrulama (2FA) kodu e-posta adresinize gönderildi.");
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
      toast.error("Lütfen 6 haneli güvenlik kodunu eksiksiz giriniz.");
      return;
    }
    setBusy(true);
    try {
      const res = await adminVerify2Fa({ data: { tempToken, code: otpCode } });
      setBusy(false);
      if (res.ok) {
        toast.success(`2FA Doğrulandı. Hoş geldiniz, ${res.name || res.username}`);
        onDone();
      }
    } catch (err: unknown) {
      setBusy(false);
      toast.error(err instanceof Error ? err.message : "2FA doğrulaması başarısız.");
    }
  }

  return (
    <div className="min-h-screen bg-graphite px-4 py-12 flex flex-col justify-center items-center">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <p className="eyebrow text-brand-yellow">Hilal Alüminyum</p>
          <h1 className="mt-2 text-3xl font-extrabold text-graphite-foreground font-display">
            Yönetim & Güvenlik Paneli
          </h1>
          <p className="mt-1 text-sm text-steel">
            Rol Tabanlı Yetkilendirme (RBAC) & 2FA Güvenlik Katmanı
          </p>
        </div>

        <div className="bg-card p-8 rounded-xl shadow-card border border-border">
          {!requires2fa ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="u">Kullanıcı Adı veya E-posta</Label>
                <Input
                  id="u"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin veya kurumsal"
                  required
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="p">Şifre</Label>
                  <span className="text-xs text-muted-foreground">En az 8 karakter</span>
                </div>
                <Input
                  id="p"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <Button className="w-full" disabled={busy || !username || !password}>
                {busy ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" /> Giriş yapılıyor…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Lock className="h-4 w-4" /> Güvenli Giriş Yap
                  </span>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerify2Fa} className="space-y-5">
              <div className="text-center space-y-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold">2FA Güvenlik Doğrulaması</h2>
                <p className="text-xs text-muted-foreground">
                  Güvenliğiniz için <strong>{emailHint || "kayıtlı e-posta"}</strong> adresinize 6 haneli doğrulama kodu gönderilmiştir.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="2fa-code" className="sr-only">6 Haneli Kod</Label>
                <Input
                  id="2fa-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="text-center font-mono text-3xl tracking-[0.3em] h-14"
                  autoFocus
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={busy || otpCode.length !== 6} className="flex-1">
                  {busy ? "Doğrulanıyor…" : "Onayla ve Gir"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setRequires2fa(false);
                    setOtpCode("");
                    setDevCode(null);
                  }}
                >
                  Geri
                </Button>
              </div>
            </form>
          )}
        </div>

        <Link to="/" className="block text-center text-sm text-steel hover:text-graphite-foreground">
          ← Hilal Alüminyum web sitesine dön
        </Link>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. DASHBOARD VE ROL TABANLI YÖNETİM (Role-Based Dashboard)
// ─────────────────────────────────────────────────────────────────────────────
function Dashboard({ currentUser }: { currentUser: { username: string | null; name: string | null; email: string | null; role: UserRole | null } }) {
  const qc = useQueryClient();
  const d = useQuery({ queryKey: ["admin-dash"], queryFn: () => adminDashboard() });

  const role = currentUser.role || "super_admin";
  const roleMeta = ROLE_INFO[role] || ROLE_INFO.super_admin;

  const refreshAll = () => {
    d.refetch();
    qc.invalidateQueries({ queryKey: ["admin-dash"] });
    qc.invalidateQueries({ queryKey: ["posts"] });
    qc.invalidateQueries({ queryKey: ["sectors"] });
    qc.invalidateQueries({ queryKey: ["jobs"] });
  };

  const handleLogout = async () => {
    await adminLogout();
    qc.setQueryData(["admin-me"], { username: null, name: null, email: null, role: null });
    qc.invalidateQueries({ queryKey: ["admin-me"] });
    toast.success("Oturum kapatıldı.");
  };

  const pendingPostsCount = (d.data?.posts || []).filter((p) => p.status === "onay_bekliyor").length;
  const newQuotesCount = (d.data?.quotes || []).filter((q) => q.status === "yeni").length;
  const newApplicationsCount = (d.data?.applications || []).filter((a) => a.status === "yeni").length;

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-graphite text-graphite-foreground border-b border-graphite-foreground/10 shadow-sm">
        <div className="container-x flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="font-display font-extrabold text-lg tracking-tight">
              HİLAL <span className="text-primary">Yönetim</span>
            </Link>
            <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${roleMeta.color}`}>
              <Shield className="h-3.5 w-3.5" />
              <span>{roleMeta.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="hidden md:flex flex-col text-right">
              <span className="font-semibold text-xs text-graphite-foreground">{currentUser.name || currentUser.username}</span>
              <span className="text-[11px] text-steel">{roleMeta.badge}</span>
            </div>

            <Link to="/" className="text-steel hover:text-graphite-foreground text-xs font-medium">
              Siteyi gör
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs text-graphite-foreground hover:bg-white/20 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış
            </button>
          </div>
        </div>
      </header>

      {/* Role Banner */}
      <div className="bg-card border-b border-border py-3">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground">Aktif Rol Yetkisi:</span>
            <span className={`px-2.5 py-0.5 rounded-full font-semibold border ${roleMeta.color}`}>
              {roleMeta.badge}
            </span>
            <span className="text-muted-foreground hidden lg:inline">{roleMeta.desc}</span>
          </div>
        </div>
      </div>

      <div className="container-x py-8">
        {/* Role-tailored Stat Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {role === "super_admin" && (
            <>
              <Stat label="Yeni Teklifler" value={newQuotesCount} badge={newQuotesCount > 0 ? "İnceleme Gerekiyor" : undefined} />
              <Stat label="Onay Bekleyen İçerik" value={pendingPostsCount} badge={pendingPostsCount > 0 ? "Onay Bekliyor" : undefined} />
              <Stat label="Açık Pozisyonlar" value={d.data?.jobs?.filter((j) => j.is_active).length ?? 0} />
              <Stat label="Kayıtlı Kullanıcılar" value={d.data?.users?.length ?? 0} />
            </>
          )}

          {role === "corporate_communications" && (
            <>
              <Stat label="Onay Bekleyenler" value={pendingPostsCount} badge={pendingPostsCount > 0 ? "İnceleme Gerekli" : "Güncel"} />
              <Stat label="Yayındaki Haberler" value={d.data?.posts?.filter((p) => p.status === "yayında").length ?? 0} />
              <Stat label="Basın Bültenleri" value={d.data?.posts?.filter((p) => p.category === "basin_bulteni").length ?? 0} />
              <Stat label="Toplam İçerik" value={d.data?.posts?.length ?? 0} />
            </>
          )}

          {role === "marketing_content" && (
            <>
              <Stat label="Sektör & Ürün Sayfaları" value={d.data?.sectors?.length ?? 0} />
              <Stat label="Taslak İçeriklerim" value={d.data?.posts?.filter((p) => p.status === "taslak").length ?? 0} />
              <Stat label="Onay Bekleyen Yazılar" value={d.data?.posts?.filter((p) => p.status === "onay_bekliyor").length ?? 0} />
              <Stat label="Yayındaki Blog Yazıları" value={d.data?.posts?.filter((p) => p.status === "yayında").length ?? 0} />
            </>
          )}

          {role === "hr_manager" && (
            <>
              <Stat label="Yeni Başvurular" value={newApplicationsCount} badge={newApplicationsCount > 0 ? "Değerlendirilecek" : undefined} />
              <Stat label="Mülakat Aşamasında" value={d.data?.applications?.filter((a) => a.status === "mülakat").length ?? 0} />
              <Stat label="Aktif İş İlanları" value={d.data?.jobs?.filter((j) => j.is_active).length ?? 0} />
              <Stat label="Toplam Başvuru" value={d.data?.applications?.length ?? 0} />
            </>
          )}
        </div>

        {/* Role-Specific Tabs */}
        {!d.data ? (
          <div className="bg-card p-12 text-center text-muted-foreground rounded-xl shadow-sm">
            <RefreshCw className="mx-auto h-6 w-6 animate-spin text-primary mb-2" />
            Yönetim verileri yükleniyor…
          </div>
        ) : (
          <RoleBasedTabs data={d.data} role={role} currentUser={currentUser} onRefresh={refreshAll} />
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, badge }: { label: string; value: number; badge?: string }) {
  return (
    <div className="bg-card p-5 rounded-xl shadow-sm border border-border">
      <div className="flex items-center justify-between">
        <p className="eyebrow text-muted-foreground">{label}</p>
        {badge && (
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-2 font-display text-3xl font-black text-foreground">{value}</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. ROL BAZLI TABLARI YÖNETEN ANA BİLEŞEN
// ─────────────────────────────────────────────────────────────────────────────
function RoleBasedTabs({
  data,
  role,
  currentUser,
  onRefresh,
}: {
  data: any;
  role: UserRole;
  currentUser: { username: string | null; role: UserRole | null };
  onRefresh: () => void;
}) {
  // Determine default tab based on role
  const defaultTab =
    role === "corporate_communications"
      ? "posts"
      : role === "marketing_content"
      ? "sectors"
      : role === "hr_manager"
      ? "jobs"
      : "quotes";

  return (
    <Tabs defaultValue={defaultTab} className="space-y-6">
      <TabsList className="flex flex-wrap h-auto p-1.5 bg-card border border-border rounded-xl">
        {/* Super Admin Tabs */}
        {role === "super_admin" && (
          <>
            <TabsTrigger value="quotes">Teklif Talepleri</TabsTrigger>
            <TabsTrigger value="posts">
              Haberler & İçerik {data.posts?.filter((p: any) => p.status === "onay_bekliyor").length > 0 && `(${data.posts.filter((p: any) => p.status === "onay_bekliyor").length})`}
            </TabsTrigger>
            <TabsTrigger value="sectors">Sektörler & Ürünler</TabsTrigger>
            <TabsTrigger value="jobs">
              Kariyer & Başvurular {data.applications?.filter((a: any) => a.status === "yeni").length > 0 && `(${data.applications.filter((a: any) => a.status === "yeni").length})`}
            </TabsTrigger>
            <TabsTrigger value="users">Kullanıcı Yönetimi (RBAC)</TabsTrigger>
            <TabsTrigger value="security">Güvenlik & IP Bloklama</TabsTrigger>
            <TabsTrigger value="settings" className="relative">
              Sistem Ayarları
              {((data.pendingApprovals?.filter((p: any) => p.status === "pending").length || 0) +
                (data.notifications?.filter((n: any) => !n.is_read).length || 0)) > 0 && (
                <span className="ml-1.5 rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {(data.pendingApprovals?.filter((p: any) => p.status === "pending").length || 0) +
                    (data.notifications?.filter((n: any) => !n.is_read).length || 0)}
                </span>
              )}
            </TabsTrigger>
          </>
        )}

        {/* Kurumsal İletişim Müdürü Tabs */}
        {role === "corporate_communications" && (
          <>
            <TabsTrigger value="posts">
              Haber, Basın Bülteni & Duyurular
            </TabsTrigger>
            <TabsTrigger value="approvals">
              Onay Bekleyenler ({data.posts?.filter((p: any) => p.status === "onay_bekliyor").length ?? 0})
            </TabsTrigger>
          </>
        )}

        {/* Pazarlama / İçerik Uzmanı Tabs */}
        {role === "marketing_content" && (
          <>
            <TabsTrigger value="sectors">Sektör & Ürün Sayfaları</TabsTrigger>
            <TabsTrigger value="blog">Blog & İçerik Taslaklarım</TabsTrigger>
          </>
        )}

        {/* İK Sorumlusu Tabs */}
        {role === "hr_manager" && (
          <>
            <TabsTrigger value="jobs">Açık Pozisyonlar ({data.jobs?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="applications">
              Gelen Başvurular ({data.applications?.length ?? 0})
            </TabsTrigger>
          </>
        )}
      </TabsList>

      {/* 1. Teklifler Tab (Super Admin) */}
      {role === "super_admin" && (
        <TabsContent value="quotes" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Gelen Teklif Talepleri</h2>
            <span className="text-sm text-muted-foreground">{data.quotes?.length ?? 0} talep kayıtlı</span>
          </div>
          {data.quotes?.length === 0 ? (
            <p className="bg-card p-8 text-center text-muted-foreground rounded-xl">Henüz teklif talebi yok.</p>
          ) : (
            data.quotes?.map((q: any) => <QuoteCard key={q.id} q={q} onRefresh={onRefresh} />)
          )}
        </TabsContent>
      )}

      {/* 2. Haberler / İçerik Tab (Super Admin & Kurumsal İletişim) */}
      {(role === "super_admin" || role === "corporate_communications") && (
        <TabsContent value="posts" className="space-y-4">
          <PostsAdmin
            posts={data.posts || []}
            role={role}
            currentUser={currentUser}
            onChange={onRefresh}
          />
        </TabsContent>
      )}

      {/* 2b. Kurumsal İletişim Müdürü Özel Onay Tabı */}
      {role === "corporate_communications" && (
        <TabsContent value="approvals" className="space-y-4">
          <PendingApprovalReview posts={data.posts || []} onRefresh={onRefresh} />
        </TabsContent>
      )}

      {/* 3. Sektörler & Ürün Sayfaları Tab (Super Admin & Pazarlama) */}
      {(role === "super_admin" || role === "marketing_content") && (
        <TabsContent value="sectors" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Sektörler ve Ürünler</h2>
              <p className="text-sm text-muted-foreground">Web sitesinde yayınlanan sektörel ürün çözümleri.</p>
            </div>
            <NewSectorForm onChange={onRefresh} />
          </div>
          {data.sectors?.map((s: any) => (
            <SectorForm key={s.id} s={s} onChange={onRefresh} />
          ))}
        </TabsContent>
      )}

      {/* 3b. Pazarlama Özel Blog/İçerik Tabı */}
      {role === "marketing_content" && (
        <TabsContent value="blog" className="space-y-4">
          <MarketingBlogManager posts={data.posts || []} onRefresh={onRefresh} />
        </TabsContent>
      )}

      {/* 4. Kariyer & Açık Pozisyonlar Tab (Super Admin & İK) */}
      {(role === "super_admin" || role === "hr_manager") && (
        <>
          <TabsContent value="jobs" className="space-y-6">
            <JobPositionsAdmin jobs={data.jobs || []} onChange={onRefresh} />
            {role === "super_admin" && (
              <div className="pt-6 border-t border-border">
                <JobApplicationsAdmin applications={data.applications || []} onChange={onRefresh} />
              </div>
            )}
          </TabsContent>

          {role === "hr_manager" && (
            <TabsContent value="applications" className="space-y-4">
              <JobApplicationsAdmin applications={data.applications || []} onChange={onRefresh} />
            </TabsContent>
          )}
        </>
      )}

      {/* 5. Kullanıcı Yönetimi Tab (Super Admin Only) */}
      {role === "super_admin" && (
        <TabsContent value="users" className="space-y-6">
          <UsersManagementAdmin users={data.users || []} onChange={onRefresh} />
        </TabsContent>
      )}

      {/* 6. Güvenlik & IP Bloklama Tab (Super Admin Only) */}
      {role === "super_admin" && (
        <TabsContent value="security" className="space-y-6">
          <SecurityAdmin blockedIps={data.blockedIps || []} auditLogs={data.auditLogs || []} onRefresh={onRefresh} />
        </TabsContent>
      )}

      {/* 7. Ayarlar Tab (Super Admin Only) */}
      {role === "super_admin" && (
        <TabsContent value="settings" className="space-y-8">
          <ApprovalAndNotificationHub
            pendingApprovals={data.pendingApprovals || []}
            notifications={data.notifications || []}
            onRefresh={onRefresh}
          />
          <SecurityScoresSettings
            securityScores={data.securityScores || []}
            onRefresh={onRefresh}
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <PasswordForm />
            <EmailsSettings />
          </div>
          <WhatsappSettings />
        </TabsContent>
      )}
    </Tabs>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. İÇERİK YÖNETİMİ VE ONAY MEKANİZMASI (Posts & Approval Flow)
// ─────────────────────────────────────────────────────────────────────────────
const emptyPost: {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  image_url: string;
  category: "haber" | "basin_bulteni" | "duyuru" | "blog";
  status: "yayında" | "onay_bekliyor" | "taslak" | "reddedildi";
} = {
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  image_url: "",
  category: "haber",
  status: "yayında",
};

function PostsAdmin({
  posts,
  role,
  currentUser,
  onChange,
}: {
  posts: Post[];
  role: UserRole;
  currentUser: { username: string | null };
  onChange: () => void;
}) {
  const [edit, setEdit] = useState<(typeof emptyPost & { id?: number }) | null>(null);
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const isMarketing = role === "marketing_content";

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;

    try {
      const res = await adminSavePost({ data: edit });
      if ((res as any)?.pendingApproval) {
        toast.info((res as any).message || "İşlem Süper Admin onayına iletildi.");
      } else {
        toast.success(
          edit.status === "onay_bekliyor"
            ? "İçerik onay için Kurumsal İletişim / Süper Admin'e gönderildi."
            : "İçerik kaydedildi."
        );
      }
      setEdit(null);
      onChange();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Kaydedilemedi.");
    }
  }

  const filteredPosts = posts.filter((p) => {
    if (catFilter !== "all" && p.category !== catFilter) return false;
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    return true;
  });

  if (edit) {
    return (
      <form onSubmit={save} className="space-y-4 bg-card p-6 rounded-xl shadow-sm border border-border">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-lg font-bold">
            {edit.id ? "İçeriği Düzenle" : "Yeni İçerik Ekle"}
          </h3>
          {isMarketing && (
            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700">
              Pazarlama Yetkisi: Yayına alma için onay gereklidir.
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Başlık</Label>
            <Input
              value={edit.title}
              onChange={(e) => setEdit({ ...edit, title: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Kısa Ad (URL Slug)</Label>
            <Input
              value={edit.slug}
              onChange={(e) => setEdit({ ...edit, slug: e.target.value })}
              placeholder="ornek-haber-basligi"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Kategori</Label>
            <select
              value={edit.category}
              onChange={(e) => setEdit({ ...edit, category: e.target.value as any })}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="haber">Haber</option>
              <option value="basin_bulteni">Basın Bülteni</option>
              <option value="duyuru">Duyuru</option>
              <option value="blog">Blog Yazısı</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label>Yayınlanma Durumu</Label>
            <select
              value={edit.status}
              onChange={(e) => setEdit({ ...edit, status: e.target.value as any })}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-semibold"
            >
              {!isMarketing && <option value="yayında">Yayında (Doğrudan Yayımla)</option>}
              <option value="onay_bekliyor">Onay Bekliyor (İncelemeye Gönder)</option>
              <option value="taslak">Taslak (Daha sonra düzenle)</option>
              {!isMarketing && <option value="reddedildi">Reddedildi</option>}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Görsel (URL veya Dosyadan Seç)</Label>
          <div className="flex gap-2">
            <Input
              value={edit.image_url}
              onChange={(e) => setEdit({ ...edit, image_url: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="flex-1"
            />
            <label className="flex cursor-pointer items-center gap-1 rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-muted">
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setEdit({ ...edit, image_url: reader.result as string });
                  reader.readAsDataURL(file);
                }}
              />
              Dosyadan seç
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Özet</Label>
          <Textarea
            rows={2}
            value={edit.excerpt}
            onChange={(e) => setEdit({ ...edit, excerpt: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label>İçerik Metni</Label>
          <Textarea
            rows={8}
            value={edit.body}
            onChange={(e) => setEdit({ ...edit, body: e.target.value })}
          />
        </div>

        <div className="flex gap-2 pt-2">
          <Button type="submit">
            {edit.status === "onay_bekliyor" ? "Onaya Gönder" : "Kaydet"}
          </Button>
          <Button type="button" variant="outline" onClick={() => setEdit(null)}>
            Vazgeç
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button onClick={() => setEdit({ ...emptyPost, status: isMarketing ? "onay_bekliyor" : "yayında" })}>
          <Plus className="mr-1.5 h-4 w-4" /> Yeni Haber / İçerik
        </Button>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Filtre:</span>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-8 rounded border border-input bg-background px-2 text-xs"
          >
            <option value="all">Tüm Kategoriler</option>
            <option value="haber">Haber</option>
            <option value="basin_bulteni">Basın Bülteni</option>
            <option value="duyuru">Duyuru</option>
            <option value="blog">Blog</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 rounded border border-input bg-background px-2 text-xs"
          >
            <option value="all">Tüm Durumlar</option>
            <option value="yayında">Yayında</option>
            <option value="onay_bekliyor">Onay Bekliyor</option>
            <option value="taslak">Taslak</option>
            <option value="reddedildi">Reddedildi</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {filteredPosts.length === 0 ? (
          <p className="bg-card p-8 text-center text-muted-foreground rounded-xl">İçerik bulunamadı.</p>
        ) : (
          filteredPosts.map((p) => (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-card p-4 rounded-xl shadow-sm border border-border"
            >
              {p.image_url && (
                <img src={p.image_url} alt="" className="h-16 w-24 object-cover rounded-md shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-foreground text-base truncate">{p.title}</p>
                  <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground uppercase">
                    {p.category}
                  </span>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Yazar: <strong>{p.author_username}</strong> · Adres: /{p.slug}
                  {p.reviewer_username && ` · Onaylayan: ${p.reviewer_username}`}
                </p>
                {p.review_notes && (
                  <p className="text-xs text-amber-700 dark:text-amber-400 mt-1 italic">
                    Not: {p.review_notes}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setEdit({
                      id: p.id,
                      slug: p.slug,
                      title: p.title,
                      excerpt: p.excerpt,
                      body: p.body,
                      image_url: p.image_url,
                      category: p.category,
                      status: p.status,
                    })
                  }
                >
                  Düzenle
                </Button>

                {!isMarketing && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={async () => {
                      if (confirm("Bu içerik silinsin mi?")) {
                        const res = await adminDeletePost({ data: { id: p.id } });
                        if ((res as any)?.pendingApproval) {
                          toast.info((res as any).message || "Silme işlemi Süper Admin onayına iletildi.");
                        } else {
                          toast.success("İçerik silindi.");
                        }
                        onChange();
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "yayında") {
    return <span className="rounded-full bg-green-500/15 text-green-700 px-2.5 py-0.5 text-[11px] font-bold">Yayında</span>;
  }
  if (status === "onay_bekliyor") {
    return <span className="rounded-full bg-amber-500/15 text-amber-700 px-2.5 py-0.5 text-[11px] font-bold">Onay Bekliyor</span>;
  }
  if (status === "reddedildi") {
    return <span className="rounded-full bg-red-500/15 text-red-700 px-2.5 py-0.5 text-[11px] font-bold">Reddedildi</span>;
  }
  return <span className="rounded-full bg-gray-500/15 text-gray-700 px-2.5 py-0.5 text-[11px] font-bold">Taslak</span>;
}

// Kurumsal İletişim Müdürü Onay Ekranı
function PendingApprovalReview({ posts, onRefresh }: { posts: Post[]; onRefresh: () => void }) {
  const pendingPosts = posts.filter((p) => p.status === "onay_bekliyor");
  const [reviewModalPost, setReviewModalPost] = useState<Post | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [busy, setBusy] = useState(false);

  const handleReviewAction = async (action: "onayla" | "reddet" | "taslaga_cevir") => {
    if (!reviewModalPost) return;
    setBusy(true);
    try {
      await adminReviewPost({
        data: {
          id: reviewModalPost.id,
          action,
          reviewNotes: reviewNote.trim() || undefined,
        },
      });
      toast.success(action === "onayla" ? "İçerik onaylandı ve yayına alındı!" : "İçerik durumu güncellendi.");
      setReviewModalPost(null);
      setReviewNote("");
      onRefresh();
    } catch {
      toast.error("İşlem gerçekleştirilemedi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Pazarlama & İçerik Ekibinden Onay Bekleyenler</h2>
        <p className="text-sm text-muted-foreground">
          Pazarlama uzmanları tarafından hazırlanan içerikleri inceleyip onaylayabilir veya düzeltme notu ile geri gönderebilirsiniz.
        </p>
      </div>

      {pendingPosts.length === 0 ? (
        <div className="bg-card p-12 text-center rounded-xl border border-border">
          <CheckCircle2 className="mx-auto h-12 w-12 text-green-500 mb-2" />
          <h3 className="font-bold text-lg">Onay Bekleyen İçerik Yok</h3>
          <p className="text-sm text-muted-foreground">Tüm içerikler incelenmiş ve yayına alınmış durumdadır.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingPosts.map((post) => (
            <div key={post.id} className="bg-card p-6 rounded-xl border border-amber-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg">{post.title}</span>
                    <span className="rounded bg-amber-500/15 text-amber-700 font-bold px-2 py-0.5 text-xs">Onay Bekliyor</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Yazar: <strong>{post.author_username}</strong> · Kategori: {post.category} · Slug: /{post.slug}
                  </p>
                </div>
                <Button size="sm" onClick={() => setReviewModalPost(post)}>
                  İncele & Karar Ver
                </Button>
              </div>

              {post.excerpt && <p className="text-sm text-foreground/80 italic">{post.excerpt}</p>}
              <p className="text-sm text-muted-foreground line-clamp-3">{post.body}</p>
            </div>
          ))}
        </div>
      )}

      {/* Review Dialog */}
      {reviewModalPost && (
        <Dialog open={true} onOpenChange={() => setReviewModalPost(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">İçerik İnceleme & Onay</DialogTitle>
              <DialogDescription>
                Yazar: {reviewModalPost.author_username} ({reviewModalPost.category})
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              <div>
                <Label className="text-xs text-muted-foreground">Başlık</Label>
                <p className="font-bold text-lg">{reviewModalPost.title}</p>
              </div>

              {reviewModalPost.image_url && (
                <img src={reviewModalPost.image_url} alt="" className="h-48 w-full object-cover rounded-lg" />
              )}

              <div>
                <Label className="text-xs text-muted-foreground">Özet</Label>
                <p className="text-sm bg-muted/40 p-3 rounded-md">{reviewModalPost.excerpt || "Özet belirtilmemiş."}</p>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">İçerik Gövdesi</Label>
                <div className="text-sm whitespace-pre-line bg-muted/40 p-3 rounded-md max-h-60 overflow-y-auto">
                  {reviewModalPost.body}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Düzeltme / Onay Notu (Yazara iletilecek):</Label>
                <Textarea
                  rows={2}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Gerekirse revizyon isteği veya onay notu ekleyin…"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-4 border-t">
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => handleReviewAction("taslaga_cevir")}
              >
                Taslağa Döndür
              </Button>
              <Button
                variant="destructive"
                disabled={busy}
                onClick={() => handleReviewAction("reddet")}
              >
                Reddet
              </Button>
              <Button
                disabled={busy}
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={() => handleReviewAction("onayla")}
              >
                Onayla ve Yayına Al
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// Pazarlama / İçerik Uzmanı Özel Ekranı
function MarketingBlogManager({ posts, onRefresh }: { posts: Post[]; onRefresh: () => void }) {
  const [showNew, setShowNew] = useState(false);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState<"onay_bekliyor" | "taslak">("onay_bekliyor");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminSavePost({
        data: {
          slug,
          title,
          excerpt,
          body,
          image_url: imageUrl,
          category: "blog",
          status,
        },
      });
      toast.success(
        status === "onay_bekliyor"
          ? "Blog yazısı Kurumsal İletişim onayına gönderildi."
          : "Taslak olarak kaydedildi."
      );
      setShowNew(false);
      setSlug("");
      setTitle("");
      setExcerpt("");
      setBody("");
      setImageUrl("");
      onRefresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Blog & İçerik Yönetimi</h2>
          <p className="text-sm text-muted-foreground">
            Pazarlama uzmanları içerik oluşturup Kurumsal İletişim onayına sunabilir.
          </p>
        </div>
        {!showNew && (
          <Button onClick={() => setShowNew(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> Yeni Blog / İçerik Gir
          </Button>
        )}
      </div>

      {showNew && (
        <form onSubmit={handleSubmit} className="bg-card p-6 rounded-xl border border-border space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-bold text-lg">Yeni Blog İçeriği Oluştur</h3>
            <span className="text-xs bg-amber-500/10 text-amber-700 px-3 py-1 rounded-full font-semibold">
              Onay Mekanizması Devrededir
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Başlık *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Örn: 2026 Alüminyum Trendleri" />
            </div>
            <div className="space-y-2">
              <Label>Kısa Ad (Slug) *</Label>
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} required placeholder="2026-aluminyum-trendleri" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Görsel Bağlantısı (URL)</Label>
              <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label>İşlem Durumu</Label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-semibold"
              >
                <option value="onay_bekliyor">Onay Bekliyor (Kurumsal İletişim'e Gönder)</option>
                <option value="taslak">Taslak Olarak Sakla</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Kısa Özet</Label>
            <Textarea rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Yazının kısa özeti…" />
          </div>

          <div className="space-y-2">
            <Label>Blog Metni</Label>
            <Textarea rows={6} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Detaylı makale içeriği…" />
          </div>

          <div className="flex gap-2">
            <Button disabled={busy}>{busy ? "Kaydediliyor…" : status === "onay_bekliyor" ? "Onaya Gönder" : "Taslağı Kaydet"}</Button>
            <Button type="button" variant="outline" onClick={() => setShowNew(false)}>Vazgeç</Button>
          </div>
        </form>
      )}

      {/* List of marketing content */}
      <div className="space-y-3">
        {posts.map((post) => (
          <div key={post.id} className="bg-card p-4 rounded-xl border border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold">{post.title}</span>
                <StatusBadge status={post.status} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Kategori: {post.category} · Yazar: {post.author_username}
                {post.review_notes && ` · Onay/Revizyon Notu: ${post.review_notes}`}
              </p>
            </div>
            <div className="text-xs text-muted-foreground">
              {post.status === "yayında" ? (
                <span className="text-green-600 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" /> Yayında
                </span>
              ) : post.status === "onay_bekliyor" ? (
                <span className="text-amber-600 font-semibold flex items-center gap-1">
                  <Clock className="h-4 w-4" /> Onay Sırasında
                </span>
              ) : (
                <span className="text-gray-500 font-semibold">Taslak</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. KARİYER VE İŞ BAŞVURULARI MODÜLÜ (HR Module)
// ─────────────────────────────────────────────────────────────────────────────
function JobPositionsAdmin({ jobs, onChange }: { jobs: JobPosition[]; onChange: () => void }) {
  const [showNew, setShowNew] = useState(false);
  const [editJob, setEditJob] = useState<JobPosition | null>(null);

  const [title, setTitle] = useState("");
  const [dept, setDept] = useState("");
  const [location, setLocation] = useState("Kağıthane / İstanbul");
  const [type, setType] = useState("Tam Zamanlı");
  const [exp, setExp] = useState("En az 2 yıl");
  const [desc, setDesc] = useState("");
  const [reqs, setReqs] = useState("");
  const [busy, setBusy] = useState(false);

  const resetForm = () => {
    setShowNew(false);
    setEditJob(null);
    setTitle("");
    setDept("");
    setLocation("Kağıthane / İstanbul");
    setType("Tam Zamanlı");
    setExp("En az 2 yıl");
    setDesc("");
    setReqs("");
  };

  const startEdit = (j: JobPosition) => {
    setEditJob(j);
    setTitle(j.title);
    setDept(j.department);
    setLocation(j.location);
    setType(j.employment_type);
    setExp(j.experience_level || "");
    setDesc(j.description);
    setReqs(j.requirements);
    setShowNew(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await adminSaveJob({
        data: {
          id: editJob ? editJob.id : undefined,
          title,
          department: dept,
          location,
          employment_type: type,
          experience_level: exp,
          description: desc,
          requirements: reqs,
        },
      });
      if ((res as any)?.pendingApproval) {
        toast.info((res as any).message || "İşlem Süper Admin onayına iletildi.");
      } else {
        toast.success(editJob ? "İş ilanı güncellendi." : "Yeni iş ilanı yayına alındı.");
      }
      resetForm();
      onChange();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (j: JobPosition) => {
    try {
      await adminToggleJob({ data: { id: j.id, isActive: !j.is_active } });
      toast.success(j.is_active ? "İlan yayından kaldırıldı." : "İlan yayına alındı.");
      onChange();
    } catch {
      toast.error("İşlem başarısız.");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Bu iş ilanı silinsin mi?")) {
      const res = await adminDeleteJob({ data: { id } });
      if ((res as any)?.pendingApproval) {
        toast.info((res as any).message || "Silme işlemi Süper Admin onayına iletildi.");
      } else {
        toast.success("İlan silindi.");
      }
      onChange();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Açık Pozisyonlar (Kariyer İlanları)</h2>
          <p className="text-sm text-muted-foreground">Kariyer sayfasında yayınlanan güncel iş ilanları.</p>
        </div>
        {!showNew && (
          <Button onClick={() => setShowNew(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> Yeni İlan Ekle
          </Button>
        )}
      </div>

      {showNew && (
        <form onSubmit={handleSave} className="bg-card p-6 rounded-xl border border-border space-y-4 shadow-sm">
          <h3 className="font-bold text-lg">{editJob ? "İlanı Düzenle" : "Yeni İş İlanı"}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Pozisyon Başlığı *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Örn: Ekstrüzyon Kalıp Mühendisi" />
            </div>
            <div className="space-y-2">
              <Label>Departman *</Label>
              <Input value={dept} onChange={(e) => setDept(e.target.value)} required placeholder="Örn: Üretim, Satış, Kalite" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Lokasyon *</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Çalışma Şekli *</Label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="Tam Zamanlı">Tam Zamanlı</option>
                <option value="Yarı Zamanlı">Yarı Zamanlı</option>
                <option value="Hibrit">Hibrit</option>
                <option value="Stajyer">Stajyer</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Deneyim Seviyesi</Label>
              <Input value={exp} onChange={(e) => setExp(e.target.value)} placeholder="Örn: 2-5 yıl" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>İş Tanımı ve Görev Sorumlulukları *</Label>
            <Textarea rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} required placeholder="Pozisyonda üstlenilecek temel görevler…" />
          </div>

          <div className="space-y-2">
            <Label>Aranan Nitelikler ve Gereksinimler *</Label>
            <Textarea rows={4} value={reqs} onChange={(e) => setReqs(e.target.value)} required placeholder="Eğitim, sertifika, yazılım bilgisi vb…" />
          </div>

          <div className="flex gap-2">
            <Button disabled={busy}>{busy ? "Kaydediliyor…" : editJob ? "Güncelle" : "İlanı Yayınla"}</Button>
            <Button type="button" variant="outline" onClick={resetForm}>Vazgeç</Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {jobs.length === 0 ? (
          <p className="bg-card p-8 text-center text-muted-foreground rounded-xl">Kayıtlı iş ilanı bulunmuyor.</p>
        ) : (
          jobs.map((job) => (
            <div key={job.id} className="bg-card p-4 rounded-xl border border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base">{job.title}</span>
                  <span className="rounded bg-primary/10 text-primary text-xs font-semibold px-2.5 py-0.5">{job.department}</span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${job.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {job.is_active ? "Aktif" : "Pasif"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {job.location} · {job.employment_type} · {job.experience_level}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => handleToggle(job)}>
                  {job.is_active ? "Durdur" : "Aktifleştir"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => startEdit(job)}>
                  Düzenle
                </Button>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(job.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function JobApplicationsAdmin({
  applications,
  onChange,
}: {
  applications: JobApplication[];
  onChange: () => void;
}) {
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [status, setStatus] = useState<JobApplication["status"]>("yeni");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const openReview = (a: JobApplication) => {
    setSelectedApp(a);
    setStatus(a.status);
    setNotes(a.notes || "");
  };

  const handleUpdate = async () => {
    if (!selectedApp) return;
    setBusy(true);
    try {
      const res = await adminSetApplicationStatus({
        data: {
          id: selectedApp.id,
          status,
          notes,
        },
      });
      if ((res as any)?.pendingApproval) {
        toast.info((res as any).message || "İşlem Süper Admin onayına iletildi.");
      } else {
        toast.success("Başvuru durumu güncellendi.");
      }
      setSelectedApp(null);
      onChange();
    } catch {
      toast.error("Güncellenemedi.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Bu başvuru silinsin mi?")) {
      const res = await adminDeleteJobApplication({ data: { id } });
      if ((res as any)?.pendingApproval) {
        toast.info((res as any).message || "Silme işlemi Süper Admin onayına iletildi.");
      } else {
        toast.success("Başvuru kaydı silindi.");
      }
      onChange();
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Gelen İş Başvuruları</h2>
        <p className="text-sm text-muted-foreground">Adayların web sitesi kariyer formundan yaptığı başvurular.</p>
      </div>

      {applications.length === 0 ? (
        <p className="bg-card p-8 text-center text-muted-foreground rounded-xl">Henüz iş başvurusu bulunmuyor.</p>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div key={app.id} className="bg-card p-4 rounded-xl border border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base">{app.full_name}</span>
                  <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold">{app.job_title}</span>
                  <ApplicationStatusBadge status={app.status} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  E-posta: <a href={`mailto:${app.email}`} className="text-primary">{app.email}</a> · Tel: {app.phone} · Deneyim: {app.experience_years || "Belirtilmemiş"} · Tarih: {new Date(app.created_at).toLocaleString("tr-TR")}
                </p>
                {app.notes && (
                  <p className="text-xs text-foreground/80 mt-1 italic">
                    İK Notu: {app.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => openReview(app)}>
                  Detay & Değerlendir
                </Button>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(app.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedApp && (
        <Dialog open={true} onOpenChange={() => setSelectedApp(null)}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">{selectedApp.full_name} - Başvuru Detayı</DialogTitle>
              <DialogDescription>
                Başvurulan Pozisyon: <strong>{selectedApp.job_title}</strong>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 text-sm">
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-3 rounded-lg">
                <div>
                  <Label className="text-xs text-muted-foreground">E-posta</Label>
                  <p className="font-semibold">{selectedApp.email}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Telefon</Label>
                  <p className="font-semibold">{selectedApp.phone}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Deneyim</Label>
                  <p className="font-semibold">{selectedApp.experience_years || "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Başvuru Tarihi</Label>
                  <p className="font-semibold">{new Date(selectedApp.created_at).toLocaleString("tr-TR")}</p>
                </div>
              </div>

              {selectedApp.resume_url_or_summary && (
                <div>
                  <Label className="text-xs text-muted-foreground">CV Özeti / Bağlantısı</Label>
                  <p className="whitespace-pre-line bg-muted/40 p-3 rounded-md text-xs">{selectedApp.resume_url_or_summary}</p>
                </div>
              )}

              {selectedApp.cover_letter && (
                <div>
                  <Label className="text-xs text-muted-foreground">Ön Yazı</Label>
                  <p className="whitespace-pre-line bg-muted/40 p-3 rounded-md text-xs">{selectedApp.cover_letter}</p>
                </div>
              )}

              <div className="border-t pt-3 space-y-3">
                <div className="space-y-1.5">
                  <Label>Değerlendirme Durumu</Label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-semibold"
                  >
                    <option value="yeni">Yeni Başvuru</option>
                    <option value="inceleniyor">İnceleniyor</option>
                    <option value="mülakat">Mülakata Çağrıldı</option>
                    <option value="olumlu">Olumlu / Kabul</option>
                    <option value="olumsuz">Olumsuz / Reddedildi</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>İK Notu</Label>
                  <Textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Aday hakkında dahili İK değerlendirme notları…"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" onClick={() => setSelectedApp(null)}>Kapat</Button>
              <Button disabled={busy} onClick={handleUpdate}>
                {busy ? "Kaydediliyor…" : "Değerlendirmeyi Kaydet"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function ApplicationStatusBadge({ status }: { status: string }) {
  if (status === "olumlu") return <span className="rounded-full bg-green-500/15 text-green-700 px-2 py-0.5 text-[11px] font-bold">Kabul Edildi</span>;
  if (status === "mülakat") return <span className="rounded-full bg-purple-500/15 text-purple-700 px-2 py-0.5 text-[11px] font-bold">Mülakat</span>;
  if (status === "inceleniyor") return <span className="rounded-full bg-blue-500/15 text-blue-700 px-2 py-0.5 text-[11px] font-bold">İnceleniyor</span>;
  if (status === "olumsuz") return <span className="rounded-full bg-red-500/15 text-red-700 px-2 py-0.5 text-[11px] font-bold">Reddedildi</span>;
  return <span className="rounded-full bg-amber-500/15 text-amber-700 px-2 py-0.5 text-[11px] font-bold">Yeni</span>;
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. KULLANICI YÖNETİMİ (RBAC User Management - Super Admin Only)
// ─────────────────────────────────────────────────────────────────────────────
function UsersManagementAdmin({ users, onChange }: { users: AdminUser[]; onChange: () => void }) {
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<AdminUser | null>(null);

  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("marketing_content");
  const [password, setPassword] = useState("");
  const [twoFactor, setTwoFactor] = useState(false);
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setShowModal(false);
    setEditUser(null);
    setUsername("");
    setName("");
    setEmail("");
    setRole("marketing_content");
    setPassword("");
    setTwoFactor(false);
    setStatus("active");
  };

  const startEdit = (u: AdminUser) => {
    setEditUser(u);
    setUsername(u.username);
    setName(u.name);
    setEmail(u.email);
    setRole(u.role);
    setPassword("");
    setTwoFactor(u.two_factor_enabled);
    setStatus(u.status as any);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminSaveUser({
        data: {
          id: editUser ? editUser.id : undefined,
          username,
          name,
          email,
          role,
          password: password.trim() || undefined,
          two_factor_enabled: twoFactor,
          status,
        },
      });
      toast.success(editUser ? "Kullanıcı güncellendi." : "Yeni yetkili kullanıcı oluşturuldu.");
      reset();
      onChange();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (u: AdminUser) => {
    if (confirm(`'${u.name}' kullanıcısını silmek istediğinize emin misiniz?`)) {
      try {
        await adminDeleteUser({ data: { id: u.id } });
        toast.success("Kullanıcı silindi.");
        onChange();
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Silinemedi.");
      }
    }
  };

  const handleToggle2Fa = async (u: AdminUser) => {
    try {
      await adminToggleUser2Fa({ data: { id: u.id, enabled: !u.two_factor_enabled } });
      toast.success(`2FA ${!u.two_factor_enabled ? "aktif edildi" : "devre dışı bırakıldı"}.`);
      onChange();
    } catch {
      toast.error("Güncellenemedi.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Yetkili Kullanıcılar & Rol Tabanlı Erişim (RBAC)</h2>
          <p className="text-sm text-muted-foreground">
            Sistemdeki yöneticileri, kurumsal rolleri ve 2FA güvenlik ayarlarını yönetin.
          </p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-1.5 h-4 w-4" /> Yeni Kullanıcı Ekle
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground border-b border-border">
              <tr>
                <th className="px-4 py-3">Ad Soyad / Kullanıcı</th>
                <th className="px-4 py-3">E-posta</th>
                <th className="px-4 py-3">Rol / Yetki</th>
                <th className="px-4 py-3">2FA Durumu</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => {
                const rMeta = ROLE_INFO[u.role] || ROLE_INFO.super_admin;
                return (
                  <tr key={u.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-foreground">{u.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">@{u.username}</p>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">{u.email || "-"}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${rMeta.color}`}>
                        {rMeta.badge}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => handleToggle2Fa(u)}
                        className={`text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1 transition-colors ${
                          u.two_factor_enabled
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {u.two_factor_enabled ? (
                          <>
                            <ShieldCheck className="h-3 w-3" /> Açık
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="h-3 w-3" /> Kapalı
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs font-bold ${u.status === "active" ? "text-green-600" : "text-red-500"}`}>
                        {u.status === "active" ? "Aktif" : "Pasif"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <Button size="sm" variant="outline" onClick={() => startEdit(u)}>
                        Düzenle
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(u)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Create/Edit Dialog */}
      {showModal && (
        <Dialog open={true} onOpenChange={reset}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">
                {editUser ? "Kullanıcıyı Düzenle" : "Yeni Yetkili Kullanıcı"}
              </DialogTitle>
              <DialogDescription>
                Kullanıcı bilgilerini ve erişim rolünü belirleyiniz.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSave} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label>Kullanıcı Adı *</Label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  required
                  disabled={Boolean(editUser)}
                  placeholder="ahmet.yilmaz"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Ad Soyad *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Ahmet Yılmaz" />
              </div>

              <div className="space-y-1.5">
                <Label>E-posta Adresi *</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="ahmet@hilal.com.tr" />
              </div>

              <div className="space-y-1.5">
                <Label>Erişim Rolü *</Label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-semibold"
                >
                  <option value="super_admin">1. Süper Admin (Tüm Sistem Ayarları & Yetkiler)</option>
                  <option value="corporate_communications">2. Kurumsal İletişim Müdürü (Haber, Basın Bülteni & Onay)</option>
                  <option value="marketing_content">3. Pazarlama / İçerik Uzmanı (Ürün & Blog Taslak)</option>
                  <option value="hr_manager">4. İK Sorumlusu (Yalnızca Kariyer & Başvurular)</option>
                </select>
                <p className="text-xs text-muted-foreground">{ROLE_INFO[role]?.desc}</p>
              </div>

              <div className="space-y-1.5">
                <Label>{editUser ? "Yeni Şifre (Değiştirmek istemiyorsanız boş bırakın)" : "Şifre *"}</Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 8 karakter, büyük/küçük harf, rakam, sembol"
                  required={!editUser}
                />
                {password && <PasswordStrengthIndicator password={password} />}
              </div>

              <div className="flex items-center justify-between border-t pt-3">
                <div className="space-y-0.5">
                  <Label>Çift Aşamalı Doğrulama (2FA)</Label>
                  <p className="text-xs text-muted-foreground">Girişlerde e-posta onay kodu istensin.</p>
                </div>
                <input
                  type="checkbox"
                  checked={twoFactor}
                  onChange={(e) => setTwoFactor(e.target.checked)}
                  className="h-5 w-5 rounded border-input"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <Button type="button" variant="outline" onClick={reset}>Vazgeç</Button>
                <Button disabled={busy}>{busy ? "Kaydediliyor…" : "Kaydet"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. GÜVENLİK KATMANI: IP BLOKLAMA & GÜVENLİK KÜTÜĞÜ (Security & IP Management)
// ─────────────────────────────────────────────────────────────────────────────
function SecurityAdmin({
  blockedIps,
  auditLogs,
  onRefresh,
}: {
  blockedIps: BlockedIp[];
  auditLogs: SecurityAuditLog[];
  onRefresh: () => void;
}) {
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [newIp, setNewIp] = useState("");
  const [reason, setReason] = useState("");
  const [hours, setHours] = useState(24);
  const [busy, setBusy] = useState(false);
  const [logFilter, setLogFilter] = useState("all");

  const handleManualBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminBlockIp({
        data: {
          ip: newIp.trim(),
          reason: reason.trim(),
          durationHours: hours,
        },
      });
      toast.success(`${newIp} IP adresi engellendi.`);
      setShowBlockModal(false);
      setNewIp("");
      setReason("");
      onRefresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Engelleme işlemi başarısız.");
    } finally {
      setBusy(false);
    }
  };

  const handleUnblock = async (id: number, ip: string) => {
    try {
      await adminUnblockIp({ data: { id, ip } });
      toast.success(`${ip} engeli kaldırıldı.`);
      onRefresh();
    } catch {
      toast.error("Engel kaldırılamadı.");
    }
  };

  const filteredLogs = auditLogs.filter((l) => (logFilter === "all" ? true : l.event_type === logFilter));

  return (
    <div className="space-y-8">
      {/* Blocked IPs Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-destructive" />
              Şüpheli ve Engellenen IP Adresleri
            </h2>
            <p className="text-sm text-muted-foreground">
              Brute-force şifre denemeleri yapan veya manuel engellenen IP adresleri sisteme erişemez.
            </p>
          </div>
          <Button variant="destructive" size="sm" onClick={() => setShowBlockModal(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> Manuel IP Engelle
          </Button>
        </div>

        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          {blockedIps.length === 0 ? (
            <p className="p-8 text-center text-muted-foreground">Şu anda aktif engellenmiş bir IP adresi yok.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground border-b border-border">
                  <tr>
                    <th className="px-4 py-3">IP Adresi</th>
                    <th className="px-4 py-3">Engelleme Nedeni</th>
                    <th className="px-4 py-3">Engelleyen</th>
                    <th className="px-4 py-3">Tarih</th>
                    <th className="px-4 py-3">Bitiş Tarihi</th>
                    <th className="px-4 py-3 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {blockedIps.map((b) => (
                    <tr key={b.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3 font-mono font-bold text-destructive">{b.ip_address}</td>
                      <td className="px-4 py-3 text-xs">{b.reason}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{b.blocked_by}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(b.created_at).toLocaleString("tr-TR")}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {b.expires_at ? new Date(b.expires_at).toLocaleString("tr-TR") : "Süresiz"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="outline" onClick={() => handleUnblock(b.id, b.ip_address)}>
                          Engeli Kaldır
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Security Audit Logs */}
      <div className="space-y-4 pt-4 border-t border-border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" />
              Güvenlik Denetim Günlüğü (Audit Logs)
            </h2>
            <p className="text-sm text-muted-foreground">
              Sistemdeki tüm oturum açma, 2FA, şifre ve yetki değişiklikleri kaydedilir.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Olay Filtresi:</span>
            <select
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
              className="h-8 rounded border border-input bg-background px-2 text-xs"
            >
              <option value="all">Tüm Olaylar</option>
              <option value="login_success">Başarılı Giriş</option>
              <option value="login_failed">Hatalı Şifre / Giriş</option>
              <option value="ip_blocked">IP Engeli</option>
              <option value="2fa_sent">2FA Gönderimi</option>
              <option value="password_changed">Şifre Değişimi</option>
            </select>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 uppercase text-muted-foreground border-b border-border sticky top-0">
                <tr>
                  <th className="px-4 py-2.5">Zaman</th>
                  <th className="px-4 py-2.5">Olay Türü</th>
                  <th className="px-4 py-2.5">Kullanıcı</th>
                  <th className="px-4 py-2.5">IP Adresi</th>
                  <th className="px-4 py-2.5">Açıklama</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/20">
                    <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString("tr-TR")}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase tracking-wider text-[10px] ${
                        log.event_type.includes("failed") || log.event_type.includes("blocked")
                          ? "bg-red-100 text-red-700"
                          : log.event_type.includes("success")
                          ? "bg-green-100 text-green-700"
                          : "bg-blue-100 text-blue-700"
                      }`}>
                        {log.event_type}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-semibold">{log.username}</td>
                    <td className="px-4 py-2.5 font-mono text-muted-foreground">{log.ip_address}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Manual IP Block Dialog */}
      {showBlockModal && (
        <Dialog open={true} onOpenChange={() => setShowBlockModal(false)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Manuel IP Adresi Engelle</DialogTitle>
              <DialogDescription>
                Şüpheli saldırı veya kötüye kullanım şüphesi taşıyan IP adresini bloklayın.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleManualBlock} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label>IP Adresi *</Label>
                <Input
                  value={newIp}
                  onChange={(e) => setNewIp(e.target.value)}
                  placeholder="Örn: 198.51.100.42"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Engelleme Sebebi *</Label>
                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Şüpheli tarama / Yetkisiz deneme"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Engel Süresi</Label>
                <select
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value={1}>1 Saat</option>
                  <option value={6}>6 Saat</option>
                  <option value={24}>24 Saat (1 Gün)</option>
                  <option value={168}>7 Gün</option>
                  <option value={720}>30 Gün</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <Button type="button" variant="outline" onClick={() => setShowBlockModal(false)}>
                  Vazgeç
                </Button>
                <Button variant="destructive" disabled={busy || !newIp || !reason}>
                  {busy ? "Engelleniyor…" : "Engelle"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. GÜÇLÜ ŞİFRE GÖSTERGESİ (Password Strength Indicator Component)
// ─────────────────────────────────────────────────────────────────────────────
function PasswordStrengthIndicator({ password }: { password: string }) {
  const result = validatePasswordStrength(password);
  const { rules, score } = result;

  const barColors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-amber-500",
    "bg-emerald-500",
    "bg-green-600",
  ];

  return (
    <div className="space-y-2 rounded-lg bg-muted/40 p-3 text-xs border border-border">
      <div className="flex items-center justify-between font-semibold">
        <span>Şifre Gücü:</span>
        <span className={result.valid ? "text-green-600 font-bold" : "text-amber-600"}>
          {score <= 1 ? "Zayıf" : score === 2 ? "Orta" : score === 3 ? "İyi" : "Çok Güçlü"}
        </span>
      </div>

      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden flex gap-1">
        {[0, 1, 2, 3].map((step) => (
          <div
            key={step}
            className={`h-full flex-1 rounded-full transition-colors ${
              step < score ? barColors[score] : "bg-muted-foreground/20"
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-1 pt-1 text-[11px]">
        <div className={`flex items-center gap-1 ${rules.minLength ? "text-green-600 font-medium" : "text-muted-foreground"}`}>
          {rules.minLength ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} En az 8 karakter
        </div>
        <div className={`flex items-center gap-1 ${rules.hasUpper ? "text-green-600 font-medium" : "text-muted-foreground"}`}>
          {rules.hasUpper ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} Büyük harf (A-Z)
        </div>
        <div className={`flex items-center gap-1 ${rules.hasLower ? "text-green-600 font-medium" : "text-muted-foreground"}`}>
          {rules.hasLower ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} Küçük harf (a-z)
        </div>
        <div className={`flex items-center gap-1 ${rules.hasNumber ? "text-green-600 font-medium" : "text-muted-foreground"}`}>
          {rules.hasNumber ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} Rakam (0-9)
        </div>
        <div className={`flex items-center gap-1 col-span-2 ${rules.hasSpecial ? "text-green-600 font-medium" : "text-muted-foreground"}`}>
          {rules.hasSpecial ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} Özel karakter (!@#$%^&*...)
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. DİĞER BİLEŞENLER (QuoteCard, SectorForm, PasswordForm, Emails, WhatsApp)
// ─────────────────────────────────────────────────────────────────────────────
function QuoteCard({ q, onRefresh }: { q: any; onRefresh: () => void }) {
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendReply() {
    if (!replyText.trim()) return;
    setBusy(true);
    try {
      await adminReplyToQuote({ data: { id: q.id, replyBody: replyText.trim() } });
      toast.success("Yanıt e-postası müşteriye gönderildi.");
      setReplying(false);
      setReplyText("");
      onRefresh();
    } catch {
      toast.error("Yanıt gönderilemedi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-card p-5 rounded-xl shadow-sm border border-border">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-bold text-base">
            {q.name} {q.company && <span className="font-normal text-muted-foreground">· {q.company}</span>}
          </p>
          <p className="text-sm text-muted-foreground">
            <a href={`mailto:${q.email}`} className="text-primary hover:underline">{q.email}</a>{" "}
            {q.phone && `· ${q.phone}`} · {new Date(q.created_at).toLocaleString("tr-TR")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={q.status}
            onChange={async (e) => {
              await adminSetQuoteStatus({ data: { id: q.id, status: e.target.value } });
              onRefresh();
            }}
            className="h-9 rounded border border-input bg-background px-2 text-sm font-semibold"
          >
            <option value="yeni">Yeni</option>
            <option value="işlemde">İşlemde</option>
            <option value="tamamlandı">Tamamlandı</option>
          </select>
          <Button size="sm" variant="outline" onClick={() => setReplying((r) => !r)}>
            Yanıtla
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={async () => {
              if (confirm("Teklif talebi silinsin mi?")) {
                await adminDeleteQuote({ data: { id: q.id } });
                onRefresh();
              }
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      {q.product && <p className="mt-3 text-sm"><span className="font-semibold">İlgilenilen Ürün:</span> {q.product}</p>}
      {q.message && <p className="mt-1 whitespace-pre-line text-sm text-foreground/85 bg-muted/30 p-3 rounded-md">{q.message}</p>}

      {replying && (
        <div className="mt-4 space-y-2 border-t pt-4">
          <Label>Müşteriye Gönderilecek Yanıt</Label>
          <Textarea rows={4} value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Sayın yetkili, teklif talebiniz incelenmiş olup…" />
          <div className="flex gap-2">
            <Button size="sm" disabled={busy || !replyText.trim()} onClick={sendReply}>
              {busy ? "Gönderiliyor…" : "Yanıtı Gönder"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setReplying(false); setReplyText(""); }}>
              Vazgeç
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function NewSectorForm({ onChange }: { onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const empty = { slug: "", title: "", summary: "", body: "", image_url: "" };
  const [v, setV] = useState(empty);
  const [busy, setBusy] = useState(false);

  if (!open) return <Button onClick={() => setOpen(true)}><Plus className="mr-1.5 h-4 w-4" /> Yeni Sektör Ekle</Button>;

  return (
    <form
      className="space-y-4 bg-card p-6 rounded-xl shadow-sm border border-border"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await adminSaveSector({ data: v });
          toast.success("Sektör sayfası oluşturuldu.");
          setV(empty);
          setOpen(false);
          onChange();
        } catch {
          toast.error("Kaydedilemedi.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="font-bold text-lg">Yeni Sektör Sayfası</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Kısa Ad (URL Slug)</Label>
          <Input value={v.slug} onChange={(e) => setV({ ...v, slug: e.target.value })} placeholder="solar-enerji" required />
        </div>
        <div className="space-y-2">
          <Label>Başlık</Label>
          <Input value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Görsel Bağlantısı</Label>
        <Input value={v.image_url} onChange={(e) => setV({ ...v, image_url: e.target.value })} placeholder="https://..." />
      </div>
      <div className="space-y-2">
        <Label>Özet</Label>
        <Textarea rows={2} value={v.summary} onChange={(e) => setV({ ...v, summary: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label>İçerik</Label>
        <Textarea rows={4} value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} />
      </div>
      <div className="flex gap-2">
        <Button disabled={busy}>{busy ? "Kaydediliyor…" : "Oluştur"}</Button>
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Vazgeç</Button>
      </div>
    </form>
  );
}

function SectorForm({ s, onChange }: { s: Sector; onChange: () => void }) {
  const [v, setV] = useState({ title: s.title, summary: s.summary, body: s.body, image_url: s.image_url });
  return (
    <form
      className="grid gap-4 bg-card p-6 rounded-xl shadow-sm border border-border md:grid-cols-[160px_1fr]"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await adminSaveSector({ data: { id: s.id, ...v } });
          toast.success("Sektör sayfası güncellendi.");
          onChange();
        } catch {
          toast.error("Kaydedilemedi.");
        }
      }}
    >
      <img src={v.image_url} alt="" className="aspect-square w-full object-cover rounded-lg" />
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />
          <Input value={v.image_url} onChange={(e) => setV({ ...v, image_url: e.target.value })} placeholder="Görsel adresi" />
        </div>
        <Textarea rows={2} value={v.summary} onChange={(e) => setV({ ...v, summary: e.target.value })} />
        <Textarea rows={4} value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} />
        <Button size="sm">Kaydet</Button>
      </div>
    </form>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 10. GÜVENLİ ŞİFRE DEĞİŞTİRME FORMU (Strong Password Policy Integrated)
// ─────────────────────────────────────────────────────────────────────────────
function PasswordForm() {
  const emails = useQuery({ queryKey: ["admin-emails-pw"], queryFn: () => adminListEmails() });
  const emailList: AdminEmail[] = emails.data ?? [];
  const [verifyVia, setVerifyVia] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sentToEmail, setSentToEmail] = useState("");
  const [busyOtp, setBusyOtp] = useState(false);
  const [busyChange, setBusyChange] = useState(false);
  const [devHint, setDevHint] = useState<string | null>(null);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!oldPassword) {
      toast.error("Lütfen mevcut şifrenizi giriniz.");
      return;
    }
    const policy = validatePasswordStrength(newPassword);
    if (!policy.valid) {
      toast.error(policy.errors[0] || "Yeni şifre güvenlik politikasına uymuyor.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Yeni şifreler birbiriyle eşleşmiyor.");
      return;
    }

    setBusyOtp(true);
    try {
      const target = verifyVia || (emailList[0]?.email ?? "");
      const res = await adminRequestPasswordOtp({ data: { oldPassword, verifyVia: target || undefined } });
      setBusyOtp(false);
      if (res.ok) {
        setOtpSent(true);
        setSentToEmail(res.email);
        if (res.devCode) setDevHint(res.devCode);
        toast.success(`Onay kodu ${res.email} adresine gönderildi!`);
      }
    } catch (err: unknown) {
      setBusyOtp(false);
      toast.error(err instanceof Error ? err.message : "Onay kodu gönderilemedi.");
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6) {
      toast.error("Lütfen 6 haneli onay kodunu giriniz.");
      return;
    }
    setBusyChange(true);
    try {
      await adminChangePassword({
        data: { oldPassword, newPassword, confirmPassword, code },
      });
      setBusyChange(false);
      toast.success("Şifreniz başarıyla güncellendi!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setCode("");
      setOtpSent(false);
      setDevHint(null);
    } catch (err: unknown) {
      setBusyChange(false);
      toast.error(err instanceof Error ? err.message : "Şifre güncellenemedi.");
    }
  }

  return (
    <div className="max-w-lg space-y-5 bg-card p-6 rounded-xl shadow-sm border border-border">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-primary" />
          Güvenli Şifre Değiştirme
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Güçlü şifre politikası ve 2 aşamalı e-posta onayı uygulanmaktadır.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="old-p">Mevcut Şifre</Label>
          <Input
            id="old-p"
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            disabled={otpSent}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="new-p">Yeni Şifre</Label>
          <Input
            id="new-p"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={otpSent}
            required
          />
          {newPassword && <PasswordStrengthIndicator password={newPassword} />}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirm-p">Yeni Şifre (Tekrar)</Label>
          <Input
            id="confirm-p"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={otpSent}
            required
          />
        </div>

        {emailList.length > 1 && !otpSent && (
          <div className="space-y-1.5">
            <Label>Onay kodunu hangi e-postaya gönderelim?</Label>
            <select
              value={verifyVia}
              onChange={(e) => setVerifyVia(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {emailList.map((em) => (
                <option key={em.id} value={em.email}>{em.email}</option>
              ))}
            </select>
          </div>
        )}

        {!otpSent ? (
          <Button
            type="button"
            onClick={handleSendOtp}
            disabled={busyOtp || !oldPassword || !newPassword || !confirmPassword}
            className="w-full"
          >
            {busyOtp ? "Onay Kodu Gönderiliyor…" : "Onay Kodu Gönder"}
          </Button>
        ) : (
          <form onSubmit={handleChangePassword} className="space-y-4 rounded-lg border border-border bg-muted/40 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="font-semibold text-primary">6 Haneli Onay Kodu</Label>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={busyOtp}
                  className="text-xs text-primary underline"
                >
                  Tekrar gönder
                </button>
              </div>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="text-center font-mono text-2xl tracking-[0.3em]"
                autoFocus
              />
              <p className="text-xs text-muted-foreground">Kod <strong>{sentToEmail}</strong> adresine gönderildi (10 dk geçerli).</p>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={busyChange || code.length !== 6} className="flex-1">
                {busyChange ? "Güncelleniyor…" : "Onayla ve Değiştir"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setOtpSent(false)}>Düzenle</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function OtpBox({
  email,
  devHint,
  onResend,
  onConfirm,
  busy,
}: {
  email: string;
  devHint?: string | null;
  onResend: () => void;
  onConfirm: (code: string) => void;
  busy: boolean;
}) {
  const [code, setCode] = useState("");
  return (
    <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
      <div className="flex items-center justify-between">
        <Label className="font-semibold text-primary">6 Haneli Onay Kodu</Label>
        <button type="button" onClick={onResend} className="text-xs text-primary underline">Tekrar gönder</button>
      </div>
      <Input
        type="text"
        inputMode="numeric"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        placeholder="123456"
        className="text-center font-mono text-2xl tracking-[0.3em]"
        autoFocus
      />
      <p className="text-xs text-muted-foreground">Kod <strong>{email}</strong> adresine gönderildi (10 dk geçerli).</p>
      <Button size="sm" disabled={busy || code.length !== 6} onClick={() => onConfirm(code)} className="w-full">
        {busy ? "Doğrulanıyor…" : "Onayla"}
      </Button>
    </div>
  );
}

function EmailsSettings() {
  const qc = useQueryClient();
  const { data: emails = [], refetch } = useQuery({ queryKey: ["admin-emails"], queryFn: () => adminListEmails() });

  const refresh = async () => {
    await refetch();
    await qc.invalidateQueries({ queryKey: ["admin-emails"] });
    await qc.invalidateQueries({ queryKey: ["admin-emails-pw"] });
    await qc.invalidateQueries({ queryKey: ["admin"] });
  };

  const [showAdd, setShowAdd] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [addVerifyVia, setAddVerifyVia] = useState("");
  const [addOtpSent, setAddOtpSent] = useState(false);
  const [addOtpEmail, setAddOtpEmail] = useState("");
  const [addDevHint, setAddDevHint] = useState<string | null>(null);
  const [busyAdd, setBusyAdd] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [busyDeleteId, setBusyDeleteId] = useState<number | null>(null);

  async function sendAddOtp() {
    if (!newEmail || !newEmail.includes("@")) {
      toast.error("Geçerli bir yeni e-posta adresi girin.");
      return;
    }
    const via = addVerifyVia || (emails[0]?.email ?? "");
    if (!via) {
      toast.error("Doğrulama kodunu göndermek için kayıtlı bir yetkili e-posta gereklidir.");
      return;
    }
    setBusyAdd(true);
    try {
      const res = await adminRequestActionOtp({
        data: { action: "add-email", verifyVia: via, payload: { newEmail } },
      });
      setAddOtpSent(true);
      setAddOtpEmail(res.email);
      setAddDevHint(res.devCode ?? null);
      toast.success(`Güvenlik onay kodu ${res.email} adresine gönderildi.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Kod gönderilemedi.");
    } finally {
      setBusyAdd(false);
    }
  }

  async function confirmAdd(code: string) {
    setBusyAdd(true);
    try {
      await adminConfirmAddEmail({ data: { code } });
      toast.success("Yeni e-posta başarıyla kaydedildi!");
      setShowAdd(false);
      setNewEmail("");
      setAddVerifyVia("");
      setAddOtpSent(false);
      setAddDevHint(null);
      await refresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Doğrulama başarısız.");
    } finally {
      setBusyAdd(false);
    }
  }

  async function executeDeleteEmail(em: AdminEmail) {
    if (emails.length <= 1) {
      toast.error("Sistemde en az bir bildirim e-postası bulunmalıdır.");
      return;
    }
    setBusyDeleteId(em.id);
    try {
      await adminDeleteEmail({ data: { id: em.id } });
      toast.success(`${em.email} başarıyla kaldırıldı!`);
      setDeleteConfirmId(null);
      await refresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "E-posta kaldırılamadı.");
    } finally {
      setBusyDeleteId(null);
    }
  }

  return (
    <div className="max-w-lg space-y-4 bg-card p-6 rounded-xl shadow-sm border border-border">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Bildirim & Güvenlik E-postaları</h2>
          <p className="mt-1 text-sm text-muted-foreground">OTP kodları ve sistem bildirimleri bu adreslere iletilir.</p>
        </div>
        {!showAdd && (
          <Button
            size="sm"
            onClick={() => {
              setShowAdd(true);
              setAddOtpSent(false);
              setAddVerifyVia(emails[0]?.email || "");
            }}
          >
            <Plus className="h-4 w-4" />
            Ekle
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {emails.map((em) => (
          <div key={em.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3">
            <span className="text-sm font-medium">{em.email}</span>
            {emails.length > 1 && (
              deleteConfirmId === em.id ? (
                <div className="flex items-center gap-1.5 bg-destructive/10 px-2 py-1 rounded">
                  <span className="text-xs text-destructive font-medium">Silinsin mi?</span>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-7 text-xs px-2"
                    disabled={busyDeleteId === em.id}
                    onClick={() => executeDeleteEmail(em)}
                  >
                    {busyDeleteId === em.id ? "Siliniyor…" : "Evet, Sil"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs px-2"
                    onClick={() => setDeleteConfirmId(null)}
                  >
                    Vazgeç
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive h-8 w-8 p-0"
                  onClick={() => setDeleteConfirmId(em.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )
            )}
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="space-y-3 rounded-lg border border-border p-4 bg-muted/20">
          <p className="font-semibold text-sm">Yeni Yetkili E-posta Ekle (Kod Onaylı)</p>
          <div className="space-y-2">
            <Label>Yeni E-posta Adresi</Label>
            <Input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="ornek@firma.com"
              disabled={addOtpSent}
              autoFocus
            />
          </div>

          {emails.length > 0 && (
            <div className="space-y-2">
              <Label>Onay Kodunun Gönderileceği Kayıtlı Yetkili E-posta</Label>
              <select
                value={addVerifyVia || emails[0]?.email}
                onChange={(e) => setAddVerifyVia(e.target.value)}
                disabled={addOtpSent}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                {emails.map((em) => (
                  <option key={em.id} value={em.email}>
                    {em.email}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">
                🔒 <strong>Güvenlik Zorunluluğu:</strong> Güvenlik gereği yeni e-posta adresi doğrudan eklenemez. Onay kodu yukarıda seçtiğiniz mevcut yetkili adresinize gönderilir.
              </p>
            </div>
          )}

          {!addOtpSent ? (
            <div className="flex gap-2 pt-1">
              <Button size="sm" disabled={busyAdd || !newEmail} onClick={sendAddOtp}>
                {busyAdd ? "Gönderiliyor…" : "Yetkili E-postama Kod Gönder"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setShowAdd(false);
                  setNewEmail("");
                  setAddOtpSent(false);
                }}
              >
                Vazgeç
              </Button>
            </div>
          ) : (
            <OtpBox
              email={addOtpEmail}
              devHint={addDevHint}
              onResend={sendAddOtp}
              onConfirm={confirmAdd}
              busy={busyAdd}
            />
          )}
        </div>
      )}
    </div>
  );
}

function WhatsappSettings() {
  const qc = useQueryClient();
  const { data: numbers = [], refetch } = useQuery({ queryKey: ["admin-whatsapp"], queryFn: () => adminListWhatsapp() });
  const emailsQuery = useQuery({ queryKey: ["admin-emails-wa"], queryFn: () => adminListEmails() });
  const emailList: AdminEmail[] = emailsQuery.data ?? [];

  const [showAdd, setShowAdd] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [verifyVia, setVerifyVia] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sentToEmail, setSentToEmail] = useState("");
  const [devHint, setDevHint] = useState<string | null>(null);
  const [busyAdd, setBusyAdd] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [busyDeleteId, setBusyDeleteId] = useState<number | null>(null);

  const refresh = async () => {
    await refetch();
    await qc.invalidateQueries({ queryKey: ["admin-whatsapp"] });
    await qc.invalidateQueries({ queryKey: ["public-whatsapp"] });
    await qc.invalidateQueries({ queryKey: ["admin"] });
  };

  async function sendAddOtp() {
    const phone = newPhone.replace(/\D/g, "");
    if (phone.length < 10) {
      toast.error("Lütfen geçerli bir telefon numarası girin (Örn: 905XXXXXXXXX).");
      return;
    }
    const via = verifyVia || (emailList[0]?.email ?? "");
    if (!via) {
      toast.error("Doğrulama kodunu göndermek için kayıtlı bir yetkili e-posta gereklidir.");
      return;
    }
    setBusyAdd(true);
    try {
      const res = await adminRequestActionOtp({
        data: {
          action: "add-wa",
          verifyVia: via,
          payload: { phone, label: newLabel },
        },
      });
      setOtpSent(true);
      setSentToEmail(res.email);
      setDevHint(res.devCode ?? null);
      toast.success(`Güvenlik onay kodu ${res.email} adresine gönderildi.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Kod gönderilemedi.");
    } finally {
      setBusyAdd(false);
    }
  }

  async function confirmAdd(code: string) {
    setBusyAdd(true);
    try {
      await adminConfirmAddWhatsapp({ data: { code } });
      toast.success("WhatsApp hattı başarıyla kaydedildi!");
      setShowAdd(false);
      setNewPhone("");
      setNewLabel("");
      setVerifyVia("");
      setOtpSent(false);
      setDevHint(null);
      await refresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Doğrulama başarısız.");
    } finally {
      setBusyAdd(false);
    }
  }

  async function executeDeleteWa(wa: WaNumber) {
    setBusyDeleteId(wa.id);
    try {
      await adminDeleteWhatsapp({ data: { id: wa.id } });
      toast.success("Numara başarıyla kaldırıldı!");
      setDeleteConfirmId(null);
      await refresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Numara silinemedi.");
    } finally {
      setBusyDeleteId(null);
    }
  }

  async function toggle(wa: WaNumber) {
    const nextState = !wa.available;
    try {
      await adminToggleWhatsapp({ data: { id: wa.id, available: nextState } });
      toast.success(nextState ? "Hat 'Müsait' durumuna alındı." : "Hat 'Meşgul' durumuna alındı.");
      await refresh();
    } catch {
      toast.error("Durum güncellenemedi.");
    }
  }

  return (
    <div className="max-w-lg space-y-4 bg-card p-6 rounded-xl shadow-sm border border-border">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">WhatsApp İletişim Hatları</h2>
          <p className="mt-1 text-sm text-muted-foreground">Ziyaretçiler müsait ve en az yoğun hatta yönlendirilir.</p>
        </div>
        {!showAdd && (
          <Button
            size="sm"
            onClick={() => {
              setShowAdd(true);
              setOtpSent(false);
              setVerifyVia(emailList[0]?.email || "");
            }}
          >
            <Plus className="h-4 w-4" />
            Numara Ekle
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {numbers.length === 0 && <p className="text-sm text-muted-foreground">Henüz numara eklenmemiş.</p>}
        {numbers.map((wa) => (
          <div key={wa.id} className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">{wa.label || wa.phone}</p>
              {wa.label && <p className="text-xs text-muted-foreground">+{wa.phone}</p>}
              <p className="text-xs text-muted-foreground">{wa.click_count} tıklama</p>
            </div>
            <button
              onClick={() => toggle(wa)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                wa.available ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-red-100 text-red-700 hover:bg-red-200"
              }`}
            >
              {wa.available ? <><Check className="h-3 w-3" />Müsait</> : <><X className="h-3 w-3" />Meşgul</>}
            </button>
            {deleteConfirmId === wa.id ? (
              <div className="flex items-center gap-1 bg-destructive/10 px-2 py-1 rounded">
                <span className="text-xs text-destructive font-medium">Silinsin mi?</span>
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-7 text-xs px-2"
                  disabled={busyDeleteId === wa.id}
                  onClick={() => executeDeleteWa(wa)}
                >
                  {busyDeleteId === wa.id ? "Siliniyor…" : "Evet, Sil"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs px-2"
                  onClick={() => setDeleteConfirmId(null)}
                >
                  Vazgeç
                </Button>
              </div>
            ) : (
              <Button
                size="icon"
                variant="ghost"
                className="text-destructive hover:text-destructive h-8 w-8"
                onClick={() => setDeleteConfirmId(wa.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="space-y-3 rounded-lg border border-border p-4 bg-muted/20">
          <p className="font-semibold text-sm">Yeni WhatsApp Hattı Ekle (Kod Onaylı)</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Telefon (Örn: 905XXXXXXXXX)</Label>
              <Input
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="905512345678"
                disabled={otpSent}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label>Etiket (İsteğe bağlı)</Label>
              <Input
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Satış Hattı"
                disabled={otpSent}
              />
            </div>
          </div>

          {emailList.length > 0 && (
            <div className="space-y-2">
              <Label>Onay Kodunun Gönderileceği Kayıtlı Yetkili E-posta</Label>
              <select
                value={verifyVia || emailList[0]?.email}
                onChange={(e) => setVerifyVia(e.target.value)}
                disabled={otpSent}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                {emailList.map((em) => (
                  <option key={em.id} value={em.email}>
                    {em.email}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">
                🔒 <strong>Güvenlik Zorunluluğu:</strong> Telefon numarası eklerken yetkisiz eklemeleri önlemek için güvenlik kodu sistemde kayıtlı yetkili e-postanıza gönderilir.
              </p>
            </div>
          )}

          {!otpSent ? (
            <div className="flex gap-2 pt-1">
              <Button size="sm" disabled={busyAdd || !newPhone} onClick={sendAddOtp}>
                {busyAdd ? "Gönderiliyor…" : "Yetkili E-postama Kod Gönder"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setShowAdd(false);
                  setNewPhone("");
                  setNewLabel("");
                  setOtpSent(false);
                }}
              >
                Vazgeç
              </Button>
            </div>
          ) : (
            <OtpBox
              email={sentToEmail}
              devHint={devHint}
              onResend={sendAddOtp}
              onConfirm={confirmAdd}
              busy={busyAdd}
            />
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 12. ONAY MERKEZİ & GÜVENLİK PUANI YÖNETİMİ (Governance & Approvals Hub)
// ─────────────────────────────────────────────────────────────────────────────
function ApprovalAndNotificationHub({
  pendingApprovals,
  notifications,
  onRefresh,
}: {
  pendingApprovals: PendingApproval[];
  notifications: AdminNotification[];
  onRefresh: () => void;
}) {
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [busyActionId, setBusyActionId] = useState<number | null>(null);
  const [busyNotif, setBusyNotif] = useState(false);

  const pendingList = pendingApprovals.filter((p) => p.status === "pending");
  const unreadNotifs = notifications.filter((n) => !n.is_read);

  const handleResolve = async (id: number, decision: "approve" | "reject", note?: string) => {
    setBusyActionId(id);
    try {
      await adminResolvePendingApproval({
        data: { id, decision, reviewNotes: note },
      });
      toast.success(decision === "approve" ? "İşlem onaylandı ve yürürlüğe girdi." : "İşlem reddedildi ve iptal edildi.");
      setRejectId(null);
      setRejectNote("");
      onRefresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "İşlem tamamlanamadı.");
    } finally {
      setBusyActionId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setBusyNotif(true);
    try {
      await adminMarkNotificationRead({ data: {} });
      toast.success("Tüm bildirimler okundu olarak işaretlendi.");
      onRefresh();
    } catch {
      toast.error("Bildirimler güncellenemedi.");
    } finally {
      setBusyNotif(false);
    }
  };

  const handleClearAll = async () => {
    if (!confirm("Tüm bildirim geçmişi silinsin mi?")) return;
    setBusyNotif(true);
    try {
      await adminClearNotifications();
      toast.success("Tüm bildirimler temizlendi.");
      onRefresh();
    } catch {
      toast.error("Bildirimler silinemedi.");
    } finally {
      setBusyNotif(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Pending Approvals Card */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <ShieldAlert className="h-5 w-5 text-amber-500" />
              Onay Bekleyen İşlemler (Puan 4 - 5)
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Yüksek güvenlik puanına sahip işlemler Süper Admin onayı verene kadar bekletilir.
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            pendingList.length > 0 ? "bg-amber-500/15 text-amber-700" : "bg-muted text-muted-foreground"
          }`}>
            {pendingList.length} talep beklemede
          </span>
        </div>

        {pendingList.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-green-500/50" />
            Şu anda onay bekleyen işlem bulunmuyor.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {pendingList.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-destructive px-2 py-0.5 text-xs font-bold text-white">
                      Puan: {item.score}/5
                    </span>
                    <span className="font-semibold text-foreground">{item.action_label}</span>
                    <span className="rounded bg-muted px-2 py-0.5 text-xs font-mono text-muted-foreground">
                      {item.action_key}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Talep Eden: <strong>{item.requested_by_name}</strong> ({item.requested_by_username} - {item.requested_by_role}) •{" "}
                    {new Date(item.created_at).toLocaleString("tr-TR")}
                  </p>
                  {item.payload && Object.keys(item.payload).length > 0 && (
                    <div className="mt-2 rounded bg-background/80 p-2 text-xs font-mono text-foreground/80 border border-border">
                      <span className="font-bold">İçerik Özeti: </span>
                      {item.payload.title ? String(item.payload.title) : ""}
                      {item.payload.status ? ` [Durum: ${String(item.payload.status)}]` : ""}
                      {item.payload.full_name ? ` Başvuran: ${String(item.payload.full_name)}` : ""}
                      {item.payload.slug ? ` Slug: ${String(item.payload.slug)}` : ""}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {rejectId === item.id ? (
                    <div className="flex flex-col gap-2 bg-background p-3 rounded-lg border border-border shadow-sm">
                      <Label className="text-xs">Reddetme Nedeni (İsteğe bağlı)</Label>
                      <Input
                        value={rejectNote}
                        onChange={(e) => setRejectNote(e.target.value)}
                        placeholder="Red gerekçesini yazınız…"
                        className="h-8 text-xs w-60"
                      />
                      <div className="flex gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={busyActionId === item.id}
                          onClick={() => handleResolve(item.id, "reject", rejectNote)}
                          className="h-7 text-xs"
                        >
                          Reddi Onayla
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => { setRejectId(null); setRejectNote(""); }}
                          className="h-7 text-xs"
                        >
                          Vazgeç
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        disabled={busyActionId === item.id}
                        onClick={() => handleResolve(item.id, "approve")}
                        className="bg-green-600 hover:bg-green-700 text-white gap-1"
                      >
                        <Check className="h-4 w-4" />
                        Onayla
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={busyActionId === item.id}
                        onClick={() => setRejectId(item.id)}
                        className="gap-1"
                      >
                        <X className="h-4 w-4" />
                        Reddet
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notifications Card */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Clock className="h-5 w-5 text-primary" />
              Sistem Güvenlik & İşlem Bildirimleri
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              3 puanlı yetkili işlemler doğrudan gerçekleştirilir ve buraya bildirim olarak düşer.
            </p>
          </div>
          <div className="flex gap-2">
            {unreadNotifs.length > 0 && (
              <Button size="sm" variant="outline" disabled={busyNotif} onClick={handleMarkAllRead}>
                Okundu Olarak İşaretle ({unreadNotifs.length})
              </Button>
            )}
            {notifications.length > 0 && (
              <Button size="sm" variant="ghost" disabled={busyNotif} onClick={handleClearAll} className="text-destructive">
                Tümünü Temizle
              </Button>
            )}
          </div>
        </div>

        {notifications.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Henüz kayıtlı bildirim bulunmuyor.</p>
        ) : (
          <div className="mt-4 divide-y divide-border">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start justify-between py-3 px-2 rounded-lg transition-colors ${
                  !notif.is_read ? "bg-muted/40 font-medium" : "text-muted-foreground"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        notif.score >= 4 ? "bg-destructive" : notif.score === 3 ? "bg-amber-500" : "bg-green-500"
                      }`}
                    />
                    <span className="text-sm font-semibold text-foreground">{notif.title}</span>
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase font-mono">
                      Puan {notif.score}
                    </span>
                  </div>
                  <p className="text-xs text-foreground/80">{notif.message}</p>
                  <p className="text-[10px] text-muted-foreground">{new Date(notif.created_at).toLocaleString("tr-TR")}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SecurityScoresSettings({
  securityScores,
  onRefresh,
}: {
  securityScores: SecurityScore[];
  onRefresh: () => void;
}) {
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("all");

  const roleMeta: Record<
    string,
    { label: string; desc: string; icon: typeof Users; color: string; badge: string }
  > = {
    corporate_communications: {
      label: "Kurumsal İletişim Müdürü",
      desc: "Basın bültenleri, kurumsal haberler ve genel yayın yönetimi",
      icon: FileText,
      color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
      badge: "İletişim",
    },
    marketing_content: {
      label: "Pazarlama / İçerik Uzmanı",
      desc: "Blog yazıları, ürün makaleleri ve dijital pazarlama içerikleri",
      icon: Sparkles,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      badge: "Pazarlama",
    },
    hr_manager: {
      label: "İnsan Kaynakları Sorumlusu",
      desc: "Açık pozisyon ilanları ve aday iş başvurusu değerlendirmeleri",
      icon: Briefcase,
      color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
      badge: "İK",
    },
  };

  const handleScoreChange = async (role: string, actionKey: string, score: number) => {
    setUpdatingKey(`${role}-${actionKey}`);
    try {
      await adminUpdateSecurityScore({ data: { role, action_key: actionKey, score } });
      toast.success(`Güvenlik puanı ${score}/5 olarak güncellendi.`);
      onRefresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Puan güncellenemedi.");
    } finally {
      setUpdatingKey(null);
    }
  };

  const roles = ["corporate_communications", "marketing_content", "hr_manager"];
  const filteredRoles = selectedRole === "all" ? roles : [selectedRole];

  return (
    <div className="space-y-6 rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-5">
        <div>
          <h2 className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            Rol Yetki Güvenlik Puanı Yönetimi
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Süper Admin dışındaki hesapların işlemlerine güvenlik puanı (1 - 5) atayarak onay süreçlerini yönetin.
          </p>
        </div>

        {/* Role Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-muted/60 p-1 border border-border/50 text-xs">
          <button
            type="button"
            onClick={() => setSelectedRole("all")}
            className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
              selectedRole === "all"
                ? "bg-card text-foreground shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Tüm Roller ({securityScores.length})
          </button>
          {roles.map((r) => {
            const count = securityScores.filter((s) => s.role === r).length;
            const meta = roleMeta[r];
            return (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRole(r)}
                className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
                  selectedRole === r
                    ? "bg-card text-foreground shadow-sm font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {meta?.badge || r} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend / Puan Skalası Bilgi Kartları */}
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-emerald-900 dark:text-emerald-200">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-xs shadow-sm">
            1-2
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-emerald-800 dark:text-emerald-300">Doğrudan İzinli</p>
            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 truncate">
              Bekletilmez, anında gerçekleşir.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-amber-900 dark:text-amber-200">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-xs shadow-sm">
            3
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-amber-800 dark:text-amber-300">Admin'e Bildirimli</p>
            <p className="text-[11px] text-amber-700/80 dark:text-amber-400/80 truncate">
              İşlem yürütülür, Admin'e bildirim düşer.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-rose-900 dark:text-rose-200">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-600 text-white font-bold text-xs shadow-sm">
            4-5
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-rose-800 dark:text-rose-300">Süper Admin Onayı Şart</p>
            <p className="text-[11px] text-rose-700/80 dark:text-rose-400/80 truncate">
              Onaylanana kadar bekletilir.
            </p>
          </div>
        </div>
      </div>

      {/* Role Groups */}
      <div className="space-y-6">
        {filteredRoles.map((roleKey) => {
          const list = securityScores.filter((s) => s.role === roleKey);
          if (list.length === 0) return null;
          const meta = roleMeta[roleKey];
          const RoleIcon = meta?.icon || Users;

          return (
            <div
              key={roleKey}
              className="rounded-xl border border-border/80 bg-background/50 overflow-hidden shadow-xs"
            >
              {/* Department Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/30 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className={`p-1.5 rounded-lg border ${meta?.color || "bg-muted"}`}>
                    <RoleIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">
                      {meta?.label || roleKey}
                    </h3>
                    <p className="text-xs text-muted-foreground">{meta?.desc}</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
                  {list.length} Yetkili İşlem
                </span>
              </div>

              {/* Action Rows */}
              <div className="divide-y divide-border/50">
                {list.map((scoreItem) => {
                  const isUpdating = updatingKey === `${scoreItem.role}-${scoreItem.action_key}`;
                  const score = Number(scoreItem.score);

                  return (
                    <div
                      key={scoreItem.action_key}
                      className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 hover:bg-muted/20 transition-colors"
                    >
                      {/* Left: Action Info */}
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-foreground">
                            {scoreItem.action_label}
                          </span>
                          <span className="rounded bg-muted/80 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                            {scoreItem.action_key}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                          {scoreItem.description}
                        </p>
                      </div>

                      {/* Right: Score Pills & Status Badge */}
                      <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
                        {/* 1-5 Segmented Capsule */}
                        <div className="flex items-center gap-1 rounded-full bg-muted/70 p-1 border border-border/50">
                          {[1, 2, 3, 4, 5].map((lvl) => {
                            const isSelected = score === lvl;
                            let btnStyle = "text-muted-foreground hover:text-foreground hover:bg-background/60";
                            if (isSelected) {
                              if (lvl <= 2) {
                                btnStyle = "bg-emerald-600 text-white font-bold shadow-xs";
                              } else if (lvl === 3) {
                                btnStyle = "bg-amber-500 text-white font-bold shadow-xs";
                              } else {
                                btnStyle = "bg-rose-600 text-white font-bold shadow-xs";
                              }
                            }

                            return (
                              <button
                                key={lvl}
                                type="button"
                                disabled={isUpdating}
                                onClick={() =>
                                  handleScoreChange(scoreItem.role, scoreItem.action_key, lvl)
                                }
                                className={`h-7 w-7 rounded-full text-xs font-medium transition-all flex items-center justify-center ${btnStyle} ${
                                  isUpdating ? "opacity-50 cursor-not-allowed" : ""
                                }`}
                                title={`Puan: ${lvl} - ${
                                  lvl <= 2 ? "Doğrudan" : lvl === 3 ? "Bildirimli" : "Onay Bekler"
                                }`}
                              >
                                {lvl}
                              </button>
                            );
                          })}
                        </div>

                        {/* Behavior Pill */}
                        <div className="min-w-[130px] flex justify-end">
                          {score <= 2 ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 border border-emerald-500/20">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                              Doğrudan
                            </span>
                          ) : score === 3 ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300 border border-amber-500/20">
                              <Bell className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                              Bildirimli
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-800 dark:text-rose-300 border border-rose-500/20">
                              <ShieldAlert className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                              Onay Bekler
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
