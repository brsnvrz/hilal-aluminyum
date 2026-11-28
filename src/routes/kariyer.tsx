import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Briefcase,
  MapPin,
  Clock,
  Send,
  CheckCircle,
  Users,
  Award,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SiteLayout } from "@/components/site/SiteLayout";
import { getJobs, submitJobApplication, type JobPosition } from "@/lib/api.functions";

export const Route = createFileRoute("/kariyer")({
  head: () => ({
    meta: [
      { title: "Kariyer & Açık Pozisyonlar | Hilal Alüminyum" },
      { name: "description", content: "Hilal Alüminyum ailesine katılın. Güncel açık iş ilanlarımız, başvuru formumuz ve kariyer fırsatları." },
      { property: "og:title", content: "Kariyer | Hilal Alüminyum" },
      { property: "og:description", content: "Alüminyum ekstrüzyon ve sanayi çözümlerinde lider ekibimizde yerinizi alın." },
    ],
  }),
  component: KariyerPage,
});

function KariyerPage() {
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: () => getJobs(),
  });

  const [selectedJob, setSelectedJob] = useState<JobPosition | null>(null);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [expandedJobId, setExpandedJobId] = useState<number | null>(null);

  // Department filter
  const [deptFilter, setDeptFilter] = useState("all");
  const departments = ["all", ...Array.from(new Set(jobs.map((j) => j.department)))];

  const filteredJobs = jobs.filter((j) => (deptFilter === "all" ? true : j.department === deptFilter));

  const openApply = (job?: JobPosition) => {
    setSelectedJob(job || null);
    setApplyModalOpen(true);
  };

  return (
    <SiteLayout>
      <div className="bg-background text-foreground">
        {/* Hero */}
        <section className="container-x pt-6 pb-2">
          <div className="relative overflow-hidden rounded-3xl bg-forest-gradient px-6 py-16 sm:px-10 text-white shadow-2xl border border-[#0E7D4A]/45 text-center">
            <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-30" />
            <div className="relative z-10">
              <span className="pill-yellow text-[11px] uppercase">Kariyer Fırsatları</span>
              <h1 className="mt-4 font-display text-4xl font-black tracking-tight sm:text-5xl text-white">
                Geleceği Birlikte <span className="text-[#F5C400]">Şekillendirelim</span>
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base text-[#CBE6D7] sm:text-lg">
                Hilal Alüminyum olarak inovasyona, mühendislik gücüne ve sürekli gelişime inanan bir ekiple büyüyoruz.
                Yeteneklerinizi değerlendirebileceğiniz açık pozisyonlarımızı inceleyin ve aramıza katılın.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button
                  size="lg"
                  className="sheen-hover rounded-2xl bg-gold-gradient text-[#00381E] font-extrabold shadow-gold hover:brightness-105"
                  onClick={() => {
                    const el = document.getElementById("pozisyonlar");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Açık Pozisyonları Gör <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-2xl border-white/25 bg-white/10 text-white hover:bg-white/20"
                  onClick={() => openApply()}
                >
                  Genel Başvuru Yap
                </Button>
              </div>
            </div>
          </div>
        </section>

      {/* Values & Culture */}
      <section className="container-x py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-bold text-lg">Güçlü Takım Ruhu</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Birbirini destekleyen, bilgi paylaşımını teşvik eden ve ortak başarıyı kutlayan dinamik bir çalışma kültürü.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-bold text-lg">Sürekli Gelişim</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Mesleki eğitimler, teknik seminerler ve sertifika programları ile kariyerinizi bir üst basamağa taşıyın.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-bold text-lg">Modern Teknoloji</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Son teknoloji ekstrüzyon presleri, robotik kesim hatları ve dijital kalite kontrol sistemleriyle çalışma imkanı.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-bold text-lg">İSG ve Güvenlik</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Çalışanlarımızın sağlığı ve iş güvenliği en öncelikli şirket politikamızdır; sıfır kaza hedefiyle üretiriz.
            </p>
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section id="pozisyonlar" className="border-t border-border bg-muted/30 py-16">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">İstihdam</p>
              <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Açık Pozisyonlar</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Hilal Alüminyum bünyesinde şu anda aktif olan iş ilanları listelenmektedir.
              </p>
            </div>

            {/* Department filters */}
            <div className="flex flex-wrap gap-2">
              {departments.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setDeptFilter(dept)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    deptFilter === dept
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border border-border bg-card text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {dept === "all" ? "Tümü" : dept}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="mt-12 text-center text-muted-foreground">Pozisyonlar yükleniyor…</div>
          ) : filteredJobs.length === 0 ? (
            <div className="mt-12 rounded-xl border border-border bg-card p-12 text-center">
              <Briefcase className="mx-auto h-12 w-12 text-muted-foreground/60" />
              <h3 className="mt-4 text-lg font-bold">Aktif İlan Bulunmuyor</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                Seçtiğiniz kategoride şu an için açık ilan bulunmamaktadır. CV bilgilerinizi veri tabanımıza eklemek için genel başvuru formunu kullanabilirsiniz.
              </p>
              <Button className="mt-6" onClick={() => openApply()}>
                Genel Başvuru Yap
              </Button>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {filteredJobs.map((job) => {
                const isExpanded = expandedJobId === job.id;
                return (
                  <div
                    key={job.id}
                    className="overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:border-primary/40"
                  >
                    <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-lg text-foreground">{job.title}</h3>
                          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                            {job.department}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {job.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {job.employment_type}
                          </span>
                          {job.experience_level && (
                            <span className="flex items-center gap-1">
                              <Award className="h-3.5 w-3.5" />
                              {job.experience_level}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                          className="text-xs"
                        >
                          {isExpanded ? (
                            <>
                              Detayları Gizle <ChevronUp className="ml-1 h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              İlan Detayı <ChevronDown className="ml-1 h-3.5 w-3.5" />
                            </>
                          )}
                        </Button>
                        <Button size="sm" onClick={() => openApply(job)}>
                          Hemen Başvur
                        </Button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-border bg-muted/20 p-6">
                        <div className="grid gap-6 md:grid-cols-2">
                          <div>
                            <h4 className="font-semibold text-sm text-foreground">İş Tanımı</h4>
                            <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                              {job.description}
                            </p>
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm text-foreground">Aranan Nitelikler</h4>
                            <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                              {job.requirements}
                            </p>
                          </div>
                        </div>
                        <div className="mt-6 flex justify-end">
                          <Button onClick={() => openApply(job)}>
                            Bu Pozisyona Başvur <ArrowRight className="ml-1.5 h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Application Dialog Modal */}
      <ApplyModal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        job={selectedJob}
      />
      </div>
    </SiteLayout>
  );
}

function ApplyModal({
  open,
  onClose,
  job,
}: {
  open: boolean;
  onClose: () => void;
  job: JobPosition | null;
}) {
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [experience, setExperience] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeSummary, setResumeSummary] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await submitJobApplication({
        data: {
          job_id: job ? job.id : null,
          job_title: job ? job.title : "Genel Başvuru",
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          experience_years: experience.trim(),
          cover_letter: coverLetter.trim(),
          resume_url_or_summary: resumeSummary.trim(),
        },
      });
      setSuccess(true);
      toast.success("İş başvurunuz başarıyla alındı.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Başvuru gönderilirken bir hata oluştu.");
    } finally {
      setBusy(false);
    }
  };

  const handleReset = () => {
    setSuccess(false);
    setFullName("");
    setEmail("");
    setPhone("");
    setExperience("");
    setCoverLetter("");
    setResumeSummary("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleReset}>
      <DialogContent className="max-w-lg sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {job ? `${job.title} Başvurusu` : "Genel İş Başvurusu"}
          </DialogTitle>
          <DialogDescription>
            {job
              ? `${job.department} departmanı için başvurunuzu iletiniz.`
              : "Hilal Alüminyum bünyesinde değerlendirilmek üzere özgeçmişinizi paylaşabilirsiniz."}
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-8 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <CheckCircle className="h-10 w-10" />
            </div>
            <h3 className="text-xl font-bold">Başvurunuz Alındı!</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Özgeçmişiniz İnsan Kaynakları departmanımız tarafından incelenecek ve niteliklerinize uygun açık pozisyonlarda sizinle iletişime geçilecektir.
            </p>
            <Button onClick={handleReset} className="mt-4">
              Tamam
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="app-name">Ad Soyad *</Label>
                <Input
                  id="app-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ahmet Yılmaz"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="app-email">E-posta Adresi *</Label>
                <Input
                  id="app-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ahmet@example.com"
                  required
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="app-phone">Telefon Numarası *</Label>
                <Input
                  id="app-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="app-exp">Deneyim Süresi</Label>
                <Input
                  id="app-exp"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="Örn: 3 yıl alüminyum profil tecrübesi"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="app-cv">Özgeçmiş Özeti veya LinkedIn / CV Linki</Label>
              <Textarea
                id="app-cv"
                rows={3}
                value={resumeSummary}
                onChange={(e) => setResumeSummary(e.target.value)}
                placeholder="Eğitim, son çalıştığınız kurumlar veya online CV/LinkedIn profil bağlantınız…"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="app-letter">Ön Yazı / Eklemek İstedikleriniz</Label>
              <Textarea
                id="app-letter"
                rows={3}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Kendinizden ve bu pozisyonu neden istediğinizden bahsedebilirsiniz…"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
                İptal
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Gönderiliyor…" : "Başvuruyu Tamamla"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
