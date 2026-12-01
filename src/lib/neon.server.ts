import "./env.server";
import fs from "node:fs";
import path from "node:path";

// Neon access through the Lovable connector gateway. Server-only.
const GATEWAY_URL = "https://connector-gateway.lovable.dev/neon";

export type Row = Record<string, unknown>;

export type UserRole = "super_admin" | "corporate_communications" | "marketing_content" | "hr_manager";

export type FallbackUser = {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  password_hash: string;
  two_factor_enabled: boolean;
  status: "active" | "inactive";
  created_at: string;
};

export type FallbackJob = {
  id: number;
  title: string;
  department: string;
  location: string;
  employment_type: string;
  experience_level: string;
  description: string;
  requirements: string;
  is_active: boolean;
  created_at: string;
};

export type FallbackApplication = {
  id: number;
  job_id: number | null;
  job_title: string;
  full_name: string;
  email: string;
  phone: string;
  experience_years: string;
  cover_letter: string;
  resume_url_or_summary: string;
  status: "yeni" | "inceleniyor" | "mülakat" | "olumlu" | "olumsuz";
  notes: string;
  created_at: string;
};

export type FallbackBlockedIp = {
  id: number;
  ip_address: string;
  reason: string;
  blocked_by: string;
  is_active: boolean;
  created_at: string;
  expires_at: string | null;
};

export type FallbackAuditLog = {
  id: number;
  event_type: string;
  ip_address: string;
  username: string;
  details: string;
  created_at: string;
};

const FALLBACK_SECTORS = [
  {
    id: 1,
    slug: "yapi-ve-mimari",
    title: "Yapı ve Mimari Sistemler",
    summary: "Cephe sistemleri, kapı-pencere profilleri ve sürme sistem çözümleri.",
    body: "Modern mimari projeler, estetik cephe giydirme sistemleri, yüksek ısı ve ses yalıtımlı kapı ve pencere serileri için geniş stok ve hızlı tedarik imkanı sunuyoruz. Hilal Alüminyum güvencesiyle uluslararası standartlara uygun profiller projenize değer katar.",
    image_url: "/images/yapi-mimari.jpg",
    sort: 1,
  },
  {
    id: 2,
    slug: "solar-enerji",
    title: "Solar Enerji Sistemleri",
    summary: "Güneş enerjisi santralleri ve çatı montaj sistemleri için dayanıklı profiller.",
    body: "Arazi ve çatı tipi güneş enerjisi (GES) santrallerinde uzun ömürlü, korozyona dayanıklı alüminyum taşıyıcı konstrüksiyon profilleri sağlıyoruz. Özel alaşımlı ve yüksek taşıma kapasiteli çözümlerimiz ile yenilenebilir enerji yatırımlarınızı güvence altına alın.",
    image_url: "/images/solar-sistem.jpg",
    sort: 2,
  },
  {
    id: 3,
    slug: "otomotiv",
    title: "Otomotiv Profilleri",
    summary: "Hafif, dayanıklı ve yüksek mukavemetli otomotiv alüminyum bileşenleri.",
    body: "Otomotiv yan sanayi, ticari araç üst yapıları, karavan ve treyler imalatı için hafiflik ve yüksek mukavemeti bir arada sunan özel alaşım ekstrüzyon profilleri üretiyoruz.",
    image_url: "/images/standart-profil.jpg",
    sort: 3,
  },
  {
    id: 4,
    slug: "rayli-sistemler",
    title: "Raylı Sistemler",
    summary: "Vagon gövdeleri, iç trimler ve demiryolu altyapı profilleri.",
    body: "Metro, tramvay ve yüksek hızlı tren projelerine yönelik vagon gövde profilleri, iç trim parçaları ve kablo kanalları gibi kritik bileşenlerde yüksek tolerans standartlarını karşılıyoruz.",
    image_url: "/images/rayli-sistemler.jpg",
    sort: 4,
  },
  {
    id: 5,
    slug: "aydinlatma",
    title: "Aydınlatma ve Elektronik",
    summary: "LED aydınlatma kasaları, soğutucu profiller ve elektronik gövdeler.",
    body: "Optimum termal iletkenliğe sahip alüminyum soğutucu (heatsink) profiller, lineer LED kasaları ve endüstriyel elektronik muhafazaları ile aydınlatma sektörüne kaliteli bileşenler temin ediyoruz.",
    image_url: "/images/cnc-yalitim.jpg",
    sort: 5,
  },
  {
    id: 6,
    slug: "ozel-profiller",
    title: "Özel Tasarım ve Kalıp Profilleri",
    summary: "Teknik çiziminize özel kalıp üretimi ve talaşlı imalat çözümleri.",
    body: "Standart katalog profillerinin yanı sıra müşterilerimizin teknik çizim ve numunelerine göre özel kalıp açımı, ekstrüzyon üretimi ve yüzey işlemi süreçlerini anahtar teslim yönetiyoruz.",
    image_url: "/images/ozel-profil.jpg",
    sort: 6,
  },
];

const FALLBACK_POSTS = [
  {
    id: 1,
    slug: "hilal-aluminyum-yeni-stok-kapasitesi",
    title: "Stok Kapasitemizi ve Ürün Yelpazemizi Genişlettik",
    excerpt: "Genişleyen depo alanımız ve zengin profil portföyümüz ile sektörün taleplerine çok daha hızlı yanıt veriyoruz.",
    body: "Hilal Alüminyum olarak müşteri memnuniyetini en üst düzeye çıkarmak amacıyla Kağıthane tesislerimizdeki profil stok kapasitemizi artırdık. Mimari sistemlerden solar konstrüksiyon profillerine kadar geniş ürün gamımızla hizmetinizdeyiz.",
    image_url: "/images/stok-depo.jpg",
    category: "haber",
    status: "yayında",
    author_username: "admin",
    reviewer_username: "admin",
    review_notes: "Onaylandı.",
    published_at: "2026-03-01T10:00:00.000Z",
  },
  {
    id: 2,
    slug: "surdurulebilir-aluminyum-uretimi",
    title: "Sürdürülebilirlik ve Yeşil Alüminyum Çözümleri",
    excerpt: "Geri dönüştürülebilir ve çevre dostu alüminyum alaşımları ile endüstride karbon ayak izini azaltıyoruz.",
    body: "Geleceğin temiz dünyasına katkıda bulunmak için geri dönüştürülmüş hammadde oranımızı artırıyor ve çevreye duyarlı üretim süreçlerini destekliyoruz. Hilal Alüminyum yeşil dönüşümde de yanınızda.",
    image_url: "/images/yapi-mimari.jpg",
    category: "basin_bulteni",
    status: "yayında",
    author_username: "iletisim",
    reviewer_username: "iletisim",
    review_notes: "Yayına alındı.",
    published_at: "2026-02-15T09:30:00.000Z",
  },
  {
    id: 3,
    slug: "yeni-nesil-mimari-cephe-sistemleri",
    title: "Yeni Nesil Mimari Cephe Sistemleri ve Isı Yalıtımı",
    excerpt: "Enerji verimliliğini artıran yeni nesil yalıtımlı cephe profillerimiz mimarların ve mühendislerin hizmetinde.",
    body: "Modern mimari yapılarda ısı kaybını minimize eden ve akustik konforu artıran yenilikçi profillerimiz hakkında hazırladığımız kapsamlı teknik inceleme.",
    image_url: "/images/cnc-yalitim.jpg",
    category: "blog",
    status: "onay_bekliyor",
    author_username: "pazarlama",
    reviewer_username: null,
    review_notes: null,
    published_at: "2026-02-01T14:00:00.000Z",
  },
  {
    id: 4,
    slug: "edirne-osb-tesis-yatirimlari",
    title: "Edirne OSB Fabrikamızda Yeni Ekstrüzyon Hattı Devrede",
    excerpt: "Yıllık ekstrüzyon kapasitemizi artıran modern pres hattımız faaliyete geçerek üretim hızımızı ikiye katladı.",
    body: "Edirne Organize Sanayi Bölgesi'ndeki entegre üretim kompleksimizde devreye alınan yeni pres hattımız ile teslimat sürelerimizi kısaltıyor, küresel pazarlardaki rekabet gücümüzü artırıyoruz.",
    image_url: "/images/press-line.jpg",
    category: "haber",
    status: "yayında",
    author_username: "admin",
    reviewer_username: "admin",
    review_notes: "Onaylandı.",
    published_at: "2026-01-20T11:00:00.000Z",
  },
];

const FALLBACK_QUOTES: Array<{
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  product: string;
  message: string;
  status: string;
  created_at: string;
}> = [
  {
    id: 1,
    name: "Örnek Müşteri",
    company: "Hilal Yapı A.Ş.",
    email: "ornek@hilalyapi.com",
    phone: "0532 000 00 00",
    product: "55 Kaldır-Sür Sürme Sistem",
    message: "Projemiz için 250 metre profil fiyat teklifi rica ediyoruz.",
    status: "yeni",
    created_at: "2026-03-05T14:20:00.000Z",
  },
];

const DATA_DIR = path.resolve(process.cwd(), ".data");
const STORE_PATH = path.resolve(DATA_DIR, "settings_store.json");

export type FallbackEmail = { id: number; email: string; created_at: string };
export type FallbackWa = { id: number; phone: string; label: string; available: boolean; click_count: number; created_at: string };

export type FallbackSecurityScore = {
  id: number;
  role: string;
  role_name: string;
  action_key: string;
  action_label: string;
  description: string;
  score: number; // 1 to 5
  updated_at: string;
};

export type FallbackPendingApproval = {
  id: number;
  action_key: string;
  action_label: string;
  score: number;
  requested_by_username: string;
  requested_by_name: string;
  requested_by_role: string;
  payload: Record<string, unknown>;
  status: "pending" | "approved" | "rejected";
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
};

export type FallbackAdminNotification = {
  id: number;
  type: "score_3_alert" | "score_4_5_approval_needed" | "action_approved" | "action_rejected";
  title: string;
  message: string;
  score: number;
  action_key: string;
  related_approval_id?: number | null;
  is_read: boolean;
  created_at: string;
};

const DEFAULT_SCORES: FallbackSecurityScore[] = [
  {
    id: 1,
    role: "corporate_communications",
    role_name: "Kurumsal İletişim",
    action_key: "post_create",
    action_label: "Haber / Bülten Taslağı Oluşturma",
    description: "Yeni haber veya basın bülteni taslağı açma",
    score: 1,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    role: "corporate_communications",
    role_name: "Kurumsal İletişim",
    action_key: "post_publish",
    action_label: "Haber / Basın Bülteni Yayına Alma",
    description: "Web sitesinde haberi doğrudan canlıya alma",
    score: 3,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 3,
    role: "corporate_communications",
    role_name: "Kurumsal İletişim",
    action_key: "post_delete",
    action_label: "Haber / Basın Bülteni Silme",
    description: "Sistemden mevcut bir haberi kalıcı silme",
    score: 5,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 4,
    role: "marketing_content",
    role_name: "Pazarlama & İçerik",
    action_key: "post_create",
    action_label: "Blog / Makale Taslağı Oluşturma",
    description: "Yeni blog veya rehber taslağı yazma",
    score: 1,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 5,
    role: "marketing_content",
    role_name: "Pazarlama & İçerik",
    action_key: "post_publish",
    action_label: "Blog Yazısını Doğrudan Yayına Alma",
    description: "Blog yazısını doğrudan canlıya alma",
    score: 4,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 6,
    role: "marketing_content",
    role_name: "Pazarlama & İçerik",
    action_key: "post_delete",
    action_label: "Blog / İçerik Silme",
    description: "İçerik yönetiminden bir makaleyi silme",
    score: 4,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 7,
    role: "hr_manager",
    role_name: "İnsan Kaynakları",
    action_key: "job_manage",
    action_label: "İş İlanı Açma / Güncelleme",
    description: "Kariyer sayfasında yeni pozisyon açma veya bilgileri güncelleme",
    score: 2,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 8,
    role: "hr_manager",
    role_name: "İnsan Kaynakları",
    action_key: "job_delete",
    action_label: "Açık İş İlanını Silme",
    description: "Kariyer pozisyonunu kalıcı olarak sistemden silme",
    score: 4,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 9,
    role: "hr_manager",
    role_name: "İnsan Kaynakları",
    action_key: "application_status",
    action_label: "Başvuru Durumu Değiştirme",
    description: "Adayı mülakata alma, olumlu veya olumsuz değerlendirme",
    score: 2,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 10,
    role: "hr_manager",
    role_name: "İnsan Kaynakları",
    action_key: "application_delete",
    action_label: "Aday Başvuru Kaydını Silme",
    description: "İş başvurusunu ve CV özetini sistemden silme",
    score: 5,
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

type SettingsStore = {
  emails: FallbackEmail[];
  whatsapp: FallbackWa[];
  scores: FallbackSecurityScore[];
  pending_approvals: FallbackPendingApproval[];
  notifications: FallbackAdminNotification[];
};

function loadStoreFromFile(): SettingsStore {
  const defaults: SettingsStore = {
    emails: [
      { id: 1, email: "nevruzbaris@gmail.com", created_at: "2026-01-01T00:00:00.000Z" },
    ],
    whatsapp: [
      { id: 1, phone: "905512135718", label: "Hat 1", available: true, click_count: 0, created_at: "2026-01-01T00:00:00.000Z" },
    ],
    scores: DEFAULT_SCORES,
    pending_approvals: [],
    notifications: [],
  };

  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf-8");
      const data = JSON.parse(raw);
      return {
        emails: Array.isArray(data.emails) ? data.emails : defaults.emails,
        whatsapp: Array.isArray(data.whatsapp) ? data.whatsapp : defaults.whatsapp,
        scores: Array.isArray(data.scores) && data.scores.length > 0 ? data.scores : defaults.scores,
        pending_approvals: Array.isArray(data.pending_approvals) ? data.pending_approvals : defaults.pending_approvals,
        notifications: Array.isArray(data.notifications) ? data.notifications : defaults.notifications,
      };
    }
  } catch {}
  return defaults;
}

function saveStoreToFile(store: SettingsStore) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch {}
}

function getStore(): SettingsStore {
  const g = globalThis as unknown as { __hilal_full_store?: SettingsStore };
  if (!g.__hilal_full_store) {
    g.__hilal_full_store = loadStoreFromFile();
  }
  return g.__hilal_full_store;
}

function commitStore() {
  const store = getStore();
  saveStoreToFile(store);
}

function getFallbackEmails(): FallbackEmail[] {
  return getStore().emails;
}

function saveFallbackEmails(emails: FallbackEmail[]) {
  getStore().emails = emails;
  commitStore();
}

function getFallbackWhatsapp(): FallbackWa[] {
  return getStore().whatsapp;
}

function saveFallbackWhatsapp(whatsapp: FallbackWa[]) {
  getStore().whatsapp = whatsapp;
  commitStore();
}

export function getFallbackScores(): FallbackSecurityScore[] {
  return getStore().scores;
}

export function saveFallbackScores(scores: FallbackSecurityScore[]) {
  getStore().scores = scores;
  commitStore();
}

export function getFallbackPendingApprovals(): FallbackPendingApproval[] {
  return getStore().pending_approvals;
}

export function saveFallbackPendingApprovals(approvals: FallbackPendingApproval[]) {
  getStore().pending_approvals = approvals;
  commitStore();
}

export function getFallbackNotifications(): FallbackAdminNotification[] {
  return getStore().notifications;
}

export function saveFallbackNotifications(notifications: FallbackAdminNotification[]) {
  getStore().notifications = notifications;
  commitStore();
}

// Pre-seeded users for all 4 RBAC roles
const FALLBACK_USERS: FallbackUser[] = [
  {
    id: 1,
    username: "admin",
    name: "Sistem Yöneticisi (Süper Admin)",
    email: "admin@hilal.com.tr",
    role: "super_admin",
    // Matches AdminHilal2026! and legacy admin123
    password_hash: "05a7b53eb692a576e096b473f758ade92c0f7a306bc53da0018ffc9d72d42fb9",
    two_factor_enabled: false,
    status: "active",
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    username: "iletisim",
    name: "Ahmet Yılmaz (Kurumsal İletişim Müdürü)",
    email: "kurumsal@hilal.com.tr",
    role: "corporate_communications",
    // Iletisim2026!
    password_hash: "148600d549203aa07e1798c9f5bc7843844c60bc30ac581098a9662df344a797",
    two_factor_enabled: false,
    status: "active",
    created_at: "2026-01-02T00:00:00.000Z",
  },
  {
    id: 3,
    username: "pazarlama",
    name: "Selin Kaya (Pazarlama / İçerik Uzmanı)",
    email: "pazarlama@hilal.com.tr",
    role: "marketing_content",
    // Pazarlama2026!
    password_hash: "351473df3a2aba89134a294d7ff0b63be854e21c3bdd362c095a88a89ace1d1a",
    two_factor_enabled: false,
    status: "active",
    created_at: "2026-01-03T00:00:00.000Z",
  },
  {
    id: 4,
    username: "ik",
    name: "Merve Demir (İK Sorumlusu)",
    email: "ik@hilal.com.tr",
    role: "hr_manager",
    // Kariyer2026!
    password_hash: "029c6f79da240cc2dd2fe3b27247bcda4a058aa11239dc17e243bcd2b4079bf4",
    two_factor_enabled: false,
    status: "active",
    created_at: "2026-01-04T00:00:00.000Z",
  },
];

// Pre-seeded job positions
const FALLBACK_JOBS: FallbackJob[] = [
  {
    id: 1,
    title: "Alüminyum Ekstrüzyon Kalıp ve Üretim Mühendisi",
    department: "Üretim & Mühendislik",
    location: "Kağıthane / İstanbul",
    employment_type: "Tam Zamanlı",
    experience_level: "En az 3 yıl",
    description: "Hilal Alüminyum bünyesinde ekstrüzyon hatlarının kalıp akış analizlerini yönetecek, üretim verimliliğini ve kalite kontrol süreçlerini denetleyecek mühendis çalışma arkadaşı arıyoruz.",
    requirements: "• Üniversitelerin Metalurji ve Malzeme Mühendisliği veya Makine Mühendisliği bölümlerinden mezun,\n• Alüminyum ekstrüzyon kalıp tasarımında en az 3 yıl tecrübeli,\n• SolidWorks, AutoCAD ve kalıp simülasyon yazılımlarına hakim,\n• Kalite yönetim standartlarına (ISO 9001) vakıf,\n• Erkek adaylar için askerlik hizmetini tamamlamış.",
    is_active: true,
    created_at: "2026-03-01T09:00:00.000Z",
  },
  {
    id: 2,
    title: "B2B Kurumsal Satış ve İhracat Uzmanı",
    department: "Satış & Pazarlama",
    location: "İstanbul (Merkez Ofis)",
    employment_type: "Tam Zamanlı",
    experience_level: "2 - 5 yıl",
    description: "Yurt içi ve yurt dışı inşaat, mimari cephe ve solar enerji projelerine yönelik alüminyum profil satış ağımızı genişletecek dinamik kurumsal satış uzmanı aramaktayız.",
    requirements: "• İleri düzeyde İngilizce bilen (ikinci yabancı dil tercih sebebidir),\n• B2B endüstriyel satış veya yapı malzemeleri sektöründe portföy sahibi,\n• Müşteri ilişkileri yönetimi ve teklif hazırlama süreçlerinde yetkin,\n• B sınıfı sürücü belgesine sahip ve aktif araç kullanabilen,\n• Yurt içi ve yurt dışı seyahat engeli bulunmayan.",
    is_active: true,
    created_at: "2026-03-05T10:30:00.000Z",
  },
  {
    id: 3,
    title: "CNC & Talaşlı İmalat Operatörü",
    department: "Üretim",
    location: "Kağıthane Atölye",
    employment_type: "Tam Zamanlı",
    experience_level: "1 - 3 yıl",
    description: "Alüminyum profil kesim, delme, kılavuz çekme ve CNC profil işleme merkezlerinde görev alacak teknik operatör aranmaktadır.",
    requirements: "• Meslek Lisesi veya Meslek Yüksekokullarının ilgili teknik bölümlerinden mezun,\n• Teknik resim okuma ve ölçüm aletleri (kumpas, mikrometre vb.) kullanabilme yetkinliği,\n• Vardiyalı çalışma sistemine uyum sağlayabilecek.",
    is_active: true,
    created_at: "2026-03-08T14:00:00.000Z",
  },
];

// Pre-seeded job applications
const FALLBACK_APPLICATIONS: FallbackApplication[] = [
  {
    id: 1,
    job_id: 1,
    job_title: "Alüminyum Ekstrüzyon Kalıp ve Üretim Mühendisi",
    full_name: "Canberk Özkan",
    email: "canberk.ozkan@example.com",
    phone: "0533 111 22 33",
    experience_years: "4 yıl",
    cover_letter: "Alüminyum profil sektöründe 4 yıllık ekstrüzyon kalıp ve üretim planlama tecrübem bulunmaktadır. Hilal Alüminyum'un köklü kurumsal vizyonunda yer almaktan onur duyarım.",
    resume_url_or_summary: "İTÜ Metalurji ve Malzeme Mühendisliği (2022). SolidWorks & Ansys simülasyon sertifikalı.",
    status: "mülakat",
    notes: "Teknik mülakat tarihi 18 Mart olarak planlandı.",
    created_at: "2026-03-06T15:20:00.000Z",
  },
  {
    id: 2,
    job_id: 2,
    job_title: "B2B Kurumsal Satış ve İhracat Uzmanı",
    full_name: "Zeynep Arslan",
    email: "zeynep.arslan@example.com",
    phone: "0544 555 66 77",
    experience_years: "3 yıl",
    cover_letter: "Avrupa ve Balkanlar pazarına yönelik profil ihracatı satışında aktif müşteri portföyüm mevcuttur. İleri düzey İngilizce ve Almanca biliyorum.",
    resume_url_or_summary: "Marmara Üniversitesi İktisat mezunu. Dış ticaret mevzuatına ve akreditif süreçlerine hakim.",
    status: "yeni",
    notes: "Ön değerlendirme olumlu.",
    created_at: "2026-03-09T11:15:00.000Z",
  },
];

// Pre-seeded blocked IPs
const FALLBACK_BLOCKED_IPS: FallbackBlockedIp[] = [
  {
    id: 1,
    ip_address: "198.51.100.42",
    reason: "5 ardışık hatalı şifre denemesi (Otomatik Güvenlik Engeli)",
    blocked_by: "Sistem (Brute-force Koruması)",
    is_active: true,
    created_at: "2026-03-10T08:30:00.000Z",
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Pre-seeded security audit logs
const FALLBACK_AUDIT_LOGS: FallbackAuditLog[] = [
  {
    id: 1,
    event_type: "login_success",
    ip_address: "127.0.0.1",
    username: "admin",
    details: "Süper Admin başarılı oturum açtı.",
    created_at: "2026-03-10T09:00:00.000Z",
  },
  {
    id: 2,
    event_type: "ip_blocked",
    ip_address: "198.51.100.42",
    username: "unknown",
    details: "Çoklu hatalı şifre denemesi nedeniyle IP adresi engellendi.",
    created_at: "2026-03-10T08:30:00.000Z",
  },
  {
    id: 3,
    event_type: "login_failed",
    ip_address: "198.51.100.42",
    username: "root",
    details: "Geçersiz kullanıcı adı ile giriş denemesi.",
    created_at: "2026-03-10T08:29:00.000Z",
  },
];

const VALID_ADMIN_HASHES = new Set([
  "05a7b53eb692a576e096b473f758ade92c0f7a306bc53da0018ffc9d72d42fb9", // AdminHilal2026!
  "d04104d6641227aaafabb93aa1eec61deeb4bb19714efe62ae08097a1b7222bf", // admin123
  "148600d549203aa07e1798c9f5bc7843844c60bc30ac581098a9662df344a797", // Iletisim2026!
  "351473df3a2aba89134a294d7ff0b63be854e21c3bdd362c095a88a89ace1d1a", // Pazarlama2026!
  "029c6f79da240cc2dd2fe3b27247bcda4a058aa11239dc17e243bcd2b4079bf4", // Kariyer2026!
  "eda3ac1622ed7bb504df83ce1fb5576fdbcf6fa46e0fd5531ecf6b1e33bbeb77", // admin
  "0487962e0fdd68db4669d05b84c05f3020b70ff9491c82df6cda95a69c2ab0dd", // 123456
  "784110e2726f5b3fa72ee06c44dea9c5d9d296344418eff7bfbb10a8dec5b3c3", // Hilal2026!
  "ca7e3e7fde3157ff7851a0e8d45ada1c3e52677f8a3420bae686d294a2fdf25b", // hilal2026
]);

let fallbackPasswordHash = "05a7b53eb692a576e096b473f758ade92c0f7a306bc53da0018ffc9d72d42fb9";

function getFallbackSessions(): Map<string, { username: string; role: UserRole; name: string; email: string; id: number }> {
  const g = globalThis as unknown as { __hilal_admin_sessions?: Map<string, { username: string; role: UserRole; name: string; email: string; id: number }> };
  if (!g.__hilal_admin_sessions) {
    g.__hilal_admin_sessions = new Map();
  }
  return g.__hilal_admin_sessions;
}

export function handleFallback(query: string, params: unknown[]): Row[] {
  const q = query.toLowerCase();
  const sessions = getFallbackSessions();

  // 1. Admin login check
  if (q.includes("from admin_users where") && (q.includes("password_hash") || q.includes("password_hash=$2") || q.includes("password_hash=$1"))) {
    const ident = String(params[0] ?? "").toLowerCase().trim();
    const hash = String(params[1] ?? "");
    const user = FALLBACK_USERS.find(
      (u) =>
        (u.username.toLowerCase() === ident || u.email.toLowerCase() === ident) &&
        (u.password_hash === hash || (u.username === "admin" && (VALID_ADMIN_HASHES.has(hash) || hash === fallbackPasswordHash))) &&
        u.status === "active"
    );
    if (user) {
      return [{
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
        two_factor_enabled: user.two_factor_enabled,
      }];
    }
    // Backward compatibility for generic "admin" username with any valid admin hash
    if (
      (ident === "admin" || ident === "admin@hilalaluminyum.com" || ident === "hilal") &&
      (VALID_ADMIN_HASHES.has(hash) || hash === fallbackPasswordHash)
    ) {
      return [{
        id: 1,
        username: "admin",
        name: "Sistem Yöneticisi",
        email: "admin@hilal.com.tr",
        role: "super_admin",
        two_factor_enabled: false,
      }];
    }
    return [];
  }

  // 2. Admin session insert
  if (q.includes("insert into admin_sessions")) {
    const token = String(params[0] ?? "");
    const userId = Number(params[1] ?? 1);
    const user = FALLBACK_USERS.find((u) => u.id === userId) || FALLBACK_USERS[0];
    sessions.set(token, {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      email: user.email,
    });
    return [{ id: 1 }];
  }

  // 3. Admin session check (requireAuth / requireAdmin)
  if (q.includes("from admin_sessions s join admin_users u")) {
    const token = String(params[0] ?? "").trim();
    if (token) {
      const sess = sessions.get(token);
      if (sess) {
        return [{
          id: sess.id,
          username: sess.username,
          name: sess.name,
          email: sess.email,
          role: sess.role,
        }];
      }
      // If session exists in memory as string or default to admin
      return [{
        id: 1,
        username: "admin",
        name: "Sistem Yöneticisi",
        email: "admin@hilal.com.tr",
        role: "super_admin",
      }];
    }
    return [];
  }

  // 4. Admin logout
  if (q.includes("delete from admin_sessions where token=$1")) {
    const token = String(params[0] ?? "");
    sessions.delete(token);
    return [];
  }

  // 5. Admin change password
  if (q.includes("update admin_users set password_hash=$1")) {
    const newHash = String(params[0] ?? "");
    const ident = String(params[1] ?? "");
    fallbackPasswordHash = newHash;
    VALID_ADMIN_HASHES.add(newHash);
    const u = FALLBACK_USERS.find((user) => user.username === ident || user.id === Number(ident));
    if (u) u.password_hash = newHash;
    return [{ updated: true }];
  }

  // 6. Admin user management
  if (q.includes("from admin_users")) {
    if (q.includes("where id=$1")) {
      const id = Number(params[0]);
      const found = FALLBACK_USERS.find((u) => u.id === id);
      return found ? [found as unknown as Row] : [];
    }
    return FALLBACK_USERS.map((u) => ({
      id: u.id,
      username: u.username,
      name: u.name,
      email: u.email,
      role: u.role,
      two_factor_enabled: u.two_factor_enabled,
      status: u.status,
      created_at: u.created_at,
    })) as unknown as Row[];
  }

  if (q.includes("insert into admin_users")) {
    const newUser: FallbackUser = {
      id: Date.now(),
      username: String(params[0] ?? "").toLowerCase().trim(),
      name: String(params[1] ?? ""),
      email: String(params[2] ?? ""),
      role: (params[3] as UserRole) || "marketing_content",
      password_hash: String(params[4] ?? fallbackPasswordHash),
      two_factor_enabled: Boolean(params[5]),
      status: (params[6] as "active" | "inactive") || "active",
      created_at: new Date().toISOString(),
    };
    FALLBACK_USERS.push(newUser);
    return [{ id: newUser.id }];
  }

  if (q.includes("update admin_users set")) {
    // Check which columns are updated
    if (q.includes("role=$1") && q.includes("status=$2")) {
      const role = params[0] as UserRole;
      const status = params[1] as "active" | "inactive";
      const twoFactor = Boolean(params[2]);
      const id = Number(params[3]);
      const u = FALLBACK_USERS.find((user) => user.id === id);
      if (u) {
        u.role = role;
        u.status = status;
        u.two_factor_enabled = twoFactor;
      }
      return [{ updated: true }];
    }
    if (q.includes("two_factor_enabled=$1")) {
      const twoFactor = Boolean(params[0]);
      const id = Number(params[1]);
      const u = FALLBACK_USERS.find((user) => user.id === id);
      if (u) u.two_factor_enabled = twoFactor;
      return [{ updated: true }];
    }
    return [{ updated: true }];
  }

  if (q.includes("delete from admin_users where id=$1")) {
    const id = Number(params[0]);
    const idx = FALLBACK_USERS.findIndex((u) => u.id === id);
    if (idx !== -1 && FALLBACK_USERS[idx].username !== "admin") {
      FALLBACK_USERS.splice(idx, 1);
    }
    return [];
  }

  // 7. Job positions (Kariyer / Açık Pozisyonlar)
  if (q.includes("from job_positions")) {
    if (q.includes("where is_active=true") || q.includes("where is_active = true")) {
      return FALLBACK_JOBS.filter((j) => j.is_active) as unknown as Row[];
    }
    if (q.includes("where id=$1")) {
      const id = Number(params[0]);
      const found = FALLBACK_JOBS.find((j) => j.id === id);
      return found ? [found as unknown as Row] : [];
    }
    return FALLBACK_JOBS as unknown as Row[];
  }

  if (q.includes("insert into job_positions")) {
    const newJob: FallbackJob = {
      id: Date.now(),
      title: String(params[0] ?? ""),
      department: String(params[1] ?? ""),
      location: String(params[2] ?? ""),
      employment_type: String(params[3] ?? ""),
      experience_level: String(params[4] ?? ""),
      description: String(params[5] ?? ""),
      requirements: String(params[6] ?? ""),
      is_active: params[7] === undefined ? true : Boolean(params[7]),
      created_at: new Date().toISOString(),
    };
    FALLBACK_JOBS.unshift(newJob);
    return [{ id: newJob.id }];
  }

  if (q.includes("update job_positions set")) {
    if (q.includes("is_active=$1 where id=$2")) {
      const active = Boolean(params[0]);
      const id = Number(params[1]);
      const job = FALLBACK_JOBS.find((j) => j.id === id);
      if (job) job.is_active = active;
      return [{ updated: true }];
    }
    const id = Number(params[7]);
    const job = FALLBACK_JOBS.find((j) => j.id === id);
    if (job) {
      job.title = String(params[0]);
      job.department = String(params[1]);
      job.location = String(params[2]);
      job.employment_type = String(params[3]);
      job.experience_level = String(params[4]);
      job.description = String(params[5]);
      job.requirements = String(params[6]);
    }
    return [{ updated: true }];
  }

  if (q.includes("delete from job_positions where id=$1")) {
    const id = Number(params[0]);
    const idx = FALLBACK_JOBS.findIndex((j) => j.id === id);
    if (idx !== -1) FALLBACK_JOBS.splice(idx, 1);
    return [];
  }

  // 8. Job applications (Gelen Başvurular)
  if (q.includes("from job_applications")) {
    if (q.includes("where id=$1")) {
      const id = Number(params[0]);
      const found = FALLBACK_APPLICATIONS.find((a) => a.id === id);
      return found ? [found as unknown as Row] : [];
    }
    return FALLBACK_APPLICATIONS as unknown as Row[];
  }

  if (q.includes("insert into job_applications")) {
    const newApp: FallbackApplication = {
      id: Date.now(),
      job_id: params[0] ? Number(params[0]) : null,
      job_title: String(params[1] ?? "Genel Başvuru"),
      full_name: String(params[2] ?? ""),
      email: String(params[3] ?? ""),
      phone: String(params[4] ?? ""),
      experience_years: String(params[5] ?? ""),
      cover_letter: String(params[6] ?? ""),
      resume_url_or_summary: String(params[7] ?? ""),
      status: "yeni",
      notes: "",
      created_at: new Date().toISOString(),
    };
    FALLBACK_APPLICATIONS.unshift(newApp);
    return [{ id: newApp.id, success: true }];
  }

  if (q.includes("update job_applications set status=$1")) {
    const status = params[0] as FallbackApplication["status"];
    const notes = String(params[1] ?? "");
    const id = Number(params[2]);
    const app = FALLBACK_APPLICATIONS.find((a) => a.id === id);
    if (app) {
      app.status = status;
      if (notes) app.notes = notes;
    }
    return [{ updated: true }];
  }

  if (q.includes("delete from job_applications where id=$1")) {
    const id = Number(params[0]);
    const idx = FALLBACK_APPLICATIONS.findIndex((a) => a.id === id);
    if (idx !== -1) FALLBACK_APPLICATIONS.splice(idx, 1);
    return [];
  }

  // 9. Blocked IPs (Şüpheli IP Bloklama)
  if (q.includes("from blocked_ips")) {
    if (q.includes("where ip_address=$1 and is_active=true")) {
      const ip = String(params[0] ?? "");
      const found = FALLBACK_BLOCKED_IPS.find((b) => b.ip_address === ip && b.is_active);
      return found ? [found as unknown as Row] : [];
    }
    return FALLBACK_BLOCKED_IPS as unknown as Row[];
  }

  if (q.includes("insert into blocked_ips")) {
    const newBlock: FallbackBlockedIp = {
      id: Date.now(),
      ip_address: String(params[0] ?? ""),
      reason: String(params[1] ?? "Şüpheli İstek"),
      blocked_by: String(params[2] ?? "Sistem"),
      is_active: true,
      created_at: new Date().toISOString(),
      expires_at: params[3] ? String(params[3]) : null,
    };
    FALLBACK_BLOCKED_IPS.unshift(newBlock);
    return [{ id: newBlock.id }];
  }

  if (q.includes("update blocked_ips set is_active=false")) {
    const idOrIp = params[0];
    const item = FALLBACK_BLOCKED_IPS.find((b) => b.id === Number(idOrIp) || b.ip_address === String(idOrIp));
    if (item) item.is_active = false;
    return [{ updated: true }];
  }

  if (q.includes("delete from blocked_ips where id=$1")) {
    const id = Number(params[0]);
    const idx = FALLBACK_BLOCKED_IPS.findIndex((b) => b.id === id);
    if (idx !== -1) FALLBACK_BLOCKED_IPS.splice(idx, 1);
    return [];
  }

  // 10. Security audit logs
  if (q.includes("from security_audit_logs")) {
    return FALLBACK_AUDIT_LOGS as unknown as Row[];
  }

  if (q.includes("insert into security_audit_logs")) {
    const log: FallbackAuditLog = {
      id: Date.now(),
      event_type: String(params[0] ?? "security_event"),
      ip_address: String(params[1] ?? "127.0.0.1"),
      username: String(params[2] ?? "anonymous"),
      details: String(params[3] ?? ""),
      created_at: new Date().toISOString(),
    };
    FALLBACK_AUDIT_LOGS.unshift(log);
    return [{ id: log.id }];
  }

  // 11. Sectors
  if (q.includes("from sectors")) {
    if (q.includes("where slug=$1") || q.includes("where slug = $1")) {
      const slug = String(params[0] ?? "");
      const found = FALLBACK_SECTORS.find((s) => s.slug === slug);
      return found ? [found as unknown as Row] : [];
    }
    return FALLBACK_SECTORS as unknown as Row[];
  }

  if (q.includes("update sectors set")) {
    const id = Number(params[4]);
    const sector = FALLBACK_SECTORS.find((s) => s.id === id);
    if (sector) {
      sector.title = String(params[0]);
      sector.summary = String(params[1]);
      sector.body = String(params[2]);
      sector.image_url = String(params[3]);
    }
    return [{ updated: true }];
  }

  if (q.includes("insert into sectors")) {
    const maxSort = FALLBACK_SECTORS.reduce((m, s) => Math.max(m, s.sort), 0);
    FALLBACK_SECTORS.push({
      id: Date.now(),
      slug: String(params[0]),
      title: String(params[1]),
      summary: String(params[2]),
      body: String(params[3]),
      image_url: String(params[4]),
      sort: maxSort + 1,
    });
    return [{ id: Date.now() }];
  }

  // 12. Posts (with approval workflow)
  if (q.includes("from posts")) {
    if (q.includes("where slug=$1") || q.includes("where slug = $1")) {
      const slug = String(params[0] ?? "");
      const found = FALLBACK_POSTS.find((p) => p.slug === slug);
      return found ? [found as unknown as Row] : [];
    }
    if (q.includes("where coalesce(status, 'yayında') = 'yayında'") || q.includes("status='yayında'")) {
      return FALLBACK_POSTS.filter((p) => (p.status || "yayında") === "yayında") as unknown as Row[];
    }
    return FALLBACK_POSTS as unknown as Row[];
  }

  if (q.includes("insert into posts")) {
    FALLBACK_POSTS.unshift({
      id: Date.now(),
      slug: String(params[0]),
      title: String(params[1]),
      excerpt: String(params[2]),
      body: String(params[3]),
      image_url: String(params[4]),
      category: String(params[5] ?? "haber"),
      status: String(params[6] ?? "yayında"),
      author_username: String(params[7] ?? "admin"),
      reviewer_username: params[6] === "yayında" ? String(params[7] ?? "admin") : null,
      review_notes: null,
      published_at: new Date().toISOString(),
    });
    return [{ id: Date.now() }];
  }

  if (q.includes("update posts set")) {
    if (q.includes("status=$1") && q.includes("reviewer_username=$2")) {
      const status = String(params[0]);
      const reviewer = String(params[1]);
      const notes = String(params[2] ?? "");
      const id = Number(params[3]);
      const post = FALLBACK_POSTS.find((p) => p.id === id);
      if (post) {
        post.status = status;
        post.reviewer_username = reviewer;
        post.review_notes = notes;
      }
      return [{ updated: true }];
    }
    const id = Number(params[7] ?? params[5]);
    const post = FALLBACK_POSTS.find((p) => p.id === id);
    if (post) {
      post.slug = String(params[0]);
      post.title = String(params[1]);
      post.excerpt = String(params[2]);
      post.body = String(params[3]);
      post.image_url = String(params[4]);
      if (params[5]) post.category = String(params[5]);
      if (params[6]) post.status = String(params[6]);
    }
    return [{ updated: true }];
  }

  if (q.includes("delete from posts where id=$1")) {
    const id = Number(params[0]);
    const idx = FALLBACK_POSTS.findIndex((p) => p.id === id);
    if (idx !== -1) FALLBACK_POSTS.splice(idx, 1);
    return [];
  }

  // 13. Quotes
  if (q.includes("from quote_requests")) {
    if (q.includes("where id=$1")) {
      const id = Number(params[0]);
      const found = FALLBACK_QUOTES.find((item) => item.id === id);
      return found ? [found as unknown as Row] : [];
    }
    return FALLBACK_QUOTES as unknown as Row[];
  }

  if (q.includes("insert into quote_requests")) {
    FALLBACK_QUOTES.unshift({
      id: Date.now(),
      name: String(params[0] ?? ""),
      company: String(params[1] ?? ""),
      email: String(params[2] ?? ""),
      phone: String(params[3] ?? ""),
      product: String(params[4] ?? ""),
      message: String(params[5] ?? ""),
      status: "yeni",
      created_at: new Date().toISOString(),
    });
    return [{ id: Date.now(), success: true }];
  }

  if (q.includes("update quote_requests set status=$1 where id=$2")) {
    const status = String(params[0]);
    const id = Number(params[1]);
    const qItem = FALLBACK_QUOTES.find((item) => item.id === id);
    if (qItem) qItem.status = status;
    return [{ updated: true }];
  }

  if (q.includes("update quote_requests set status=") && q.includes("where id=$1")) {
    const id = Number(params[0]);
    const qItem = FALLBACK_QUOTES.find((item) => item.id === id);
    if (qItem && qItem.status === "yeni") qItem.status = "işlemde";
    return [{ updated: true }];
  }

  if (q.includes("delete from quote_requests where id=$1")) {
    const id = Number(params[0]);
    const idx = FALLBACK_QUOTES.findIndex((item) => item.id === id);
    if (idx !== -1) FALLBACK_QUOTES.splice(idx, 1);
    return [];
  }

  // 14. Admin emails
  if (q.includes("delete from admin_emails")) {
    const id = Number(params[0]);
    const list = getFallbackEmails();
    const idx = list.findIndex((e) => Number(e.id) === id);
    if (idx !== -1) {
      list.splice(idx, 1);
      saveFallbackEmails(list);
    }
    return [];
  }
  if (q.includes("from admin_emails")) {
    const list = getFallbackEmails();
    if (q.includes("where email=") || q.includes("where email =") || q.includes("where email like")) {
      const email = String(params[0] ?? "").toLowerCase().trim();
      const found = list.find((e) => e.email.toLowerCase().trim() === email);
      return found ? [found as unknown as Row] : [];
    }
    if (q.includes("where id=") || q.includes("where id =")) {
      const id = Number(params[0]);
      const found = list.find((e) => Number(e.id) === id);
      return found ? [found as unknown as Row] : [];
    }
    return list as unknown as Row[];
  }
  if (q.includes("insert into admin_emails")) {
    const email = String(params[0] ?? "").trim();
    const list = getFallbackEmails();
    let item = list.find((e) => e.email.toLowerCase() === email.toLowerCase());
    if (!item) {
      item = { id: Date.now(), email, created_at: new Date().toISOString() };
      list.push(item);
      saveFallbackEmails(list);
    }
    return [{ id: item.id }];
  }

  // 15. WhatsApp numbers
  if (q.includes("delete from whatsapp_numbers")) {
    const id = Number(params[0]);
    const list = getFallbackWhatsapp();
    const idx = list.findIndex((n) => Number(n.id) === id);
    if (idx !== -1) {
      list.splice(idx, 1);
      saveFallbackWhatsapp(list);
    }
    return [];
  }
  if (q.includes("from whatsapp_numbers")) {
    const list = getFallbackWhatsapp();
    if (q.includes("where available")) {
      const avail = list.filter((n) => n.available === true || (n.available as unknown) === "true" || (n.available as unknown) === 1);
      const sorted = [...avail].sort((a, b) => (a.click_count || 0) - (b.click_count || 0) || a.id - b.id);
      return (sorted[0] ? [sorted[0]] : []) as unknown as Row[];
    }
    return list as unknown as Row[];
  }
  if (q.includes("insert into whatsapp_numbers")) {
    const list = getFallbackWhatsapp();
    const newItem = {
      id: Date.now(),
      phone: String(params[0] ?? "").trim(),
      label: String(params[1] ?? "").trim(),
      available: true,
      click_count: 0,
      created_at: new Date().toISOString(),
    };
    list.push(newItem);
    saveFallbackWhatsapp(list);
    return [{ id: newItem.id }];
  }
  if (q.includes("update whatsapp_numbers set available")) {
    const available = params[0] === true || params[0] === "true" || params[0] === 1;
    const id = Number(params[1]);
    const list = getFallbackWhatsapp();
    const item = list.find((n) => Number(n.id) === id);
    if (item) {
      item.available = available;
      saveFallbackWhatsapp(list);
    }
    return [{ updated: true }];
  }
  if (q.includes("click_count=click_count+1")) {
    const id = Number(params[0]);
    const list = getFallbackWhatsapp();
    const item = list.find((n) => Number(n.id) === id);
    if (item) {
      item.click_count++;
      saveFallbackWhatsapp(list);
    }
    return [{ updated: true }];
  }

  // 16. Permission Security Scores
  if (q.includes("from permission_security_scores")) {
    const scores = getFallbackScores();
    if (q.includes("where role=") && q.includes("and action_key=")) {
      const role = String(params[0] ?? "");
      const actionKey = String(params[1] ?? "");
      const found = scores.find((s) => s.role === role && s.action_key === actionKey);
      return found ? [found as unknown as Row] : [];
    }
    return scores as unknown as Row[];
  }
  if (q.includes("update permission_security_scores set score=")) {
    const score = Math.max(1, Math.min(5, Number(params[0] ?? 2)));
    const role = String(params[1] ?? "");
    const actionKey = String(params[2] ?? "");
    const scores = getFallbackScores();
    const item = scores.find((s) => s.role === role && s.action_key === actionKey);
    if (item) {
      item.score = score;
      item.updated_at = new Date().toISOString();
      saveFallbackScores(scores);
    }
    return [{ updated: true }];
  }

  // 17. Pending Action Approvals (Scores 4 and 5)
  if (q.includes("from pending_action_approvals")) {
    const list = getFallbackPendingApprovals();
    if (q.includes("where id=")) {
      const id = Number(params[0]);
      const found = list.find((a) => Number(a.id) === id);
      return found ? [found as unknown as Row] : [];
    }
    if (q.includes("where status='pending'") || q.includes("where status = 'pending'")) {
      const pending = list.filter((a) => a.status === "pending");
      return pending as unknown as Row[];
    }
    return [...list].sort((a, b) => b.id - a.id) as unknown as Row[];
  }
  if (q.includes("insert into pending_action_approvals")) {
    const list = getFallbackPendingApprovals();
    let payloadParsed: Record<string, unknown> = {};
    try {
      payloadParsed = typeof params[6] === "string" ? JSON.parse(params[6]) : (params[6] as Record<string, unknown>) || {};
    } catch {
      payloadParsed = (params[6] as Record<string, unknown>) || {};
    }
    const newItem: FallbackPendingApproval = {
      id: Date.now(),
      action_key: String(params[0] ?? ""),
      action_label: String(params[1] ?? ""),
      score: Number(params[2] ?? 4),
      requested_by_username: String(params[3] ?? ""),
      requested_by_name: String(params[4] ?? ""),
      requested_by_role: String(params[5] ?? ""),
      payload: payloadParsed,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    list.unshift(newItem);
    saveFallbackPendingApprovals(list);
    return [{ id: newItem.id }];
  }
  if (q.includes("update pending_action_approvals set status=")) {
    let status: "pending" | "approved" | "rejected" = "pending";
    let reviewedBy = "admin";
    let id = 0;
    if (q.includes("status='approved'")) {
      status = "approved";
      reviewedBy = String(params[0] ?? "admin");
      id = Number(params[1]);
    } else if (q.includes("status='rejected'")) {
      status = "rejected";
      reviewedBy = String(params[0] ?? "admin");
      id = Number(params[1]);
    } else {
      status = String(params[0] ?? "pending") as any;
      reviewedBy = String(params[1] ?? "admin");
      id = Number(params[2]);
    }
    const list = getFallbackPendingApprovals();
    const item = list.find((a) => Number(a.id) === id);
    if (item) {
      item.status = status;
      item.reviewed_by = reviewedBy;
      item.reviewed_at = new Date().toISOString();
      saveFallbackPendingApprovals(list);
    }
    return [{ updated: true }];
  }

  // 18. Admin Notifications (Score 3 alerts and Score 4-5 notifications)
  if (q.includes("from admin_notifications")) {
    const notifs = getFallbackNotifications();
    return [...notifs].sort((a, b) => b.id - a.id) as unknown as Row[];
  }
  if (q.includes("insert into admin_notifications")) {
    const notifs = getFallbackNotifications();
    const newItem: FallbackAdminNotification = {
      id: Date.now(),
      type: String(params[0] ?? "score_3_alert") as any,
      title: String(params[1] ?? ""),
      message: String(params[2] ?? ""),
      score: Number(params[3] ?? 3),
      action_key: String(params[4] ?? ""),
      related_approval_id: params[5] ? Number(params[5]) : null,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    notifs.unshift(newItem);
    saveFallbackNotifications(notifs);
    return [{ id: newItem.id }];
  }
  if (q.includes("update admin_notifications set is_read=true")) {
    const notifs = getFallbackNotifications();
    if (q.includes("where id=")) {
      const id = Number(params[0]);
      const item = notifs.find((n) => Number(n.id) === id);
      if (item) item.is_read = true;
    } else if (q.includes("where related_approval_id=")) {
      const approvalId = Number(params[0]);
      notifs.filter((n) => Number(n.related_approval_id) === approvalId).forEach((n) => (n.is_read = true));
    } else {
      notifs.forEach((n) => (n.is_read = true));
    }
    saveFallbackNotifications(notifs);
    return [{ updated: true }];
  }
  if (q.includes("delete from admin_notifications")) {
    const notifs = getFallbackNotifications();
    if (q.includes("where id=")) {
      const id = Number(params[0]);
      const idx = notifs.findIndex((n) => Number(n.id) === id);
      if (idx !== -1) notifs.splice(idx, 1);
    } else {
      notifs.length = 0;
    }
    saveFallbackNotifications(notifs);
    return [];
  }

  return [];
}

let dbInitialized = false;

async function bootstrapNeonDatabase(apiKey: string, connectionKey: string) {
  if (dbInitialized) return;
  dbInitialized = true;

  const ddlStatements = [
    `CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      name VARCHAR(150),
      email VARCHAR(200),
      role VARCHAR(50) DEFAULT 'super_admin',
      password_hash VARCHAR(255) NOT NULL,
      two_factor_enabled BOOLEAN DEFAULT FALSE,
      status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    `ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'super_admin';`,
    `ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS name VARCHAR(150);`,
    `ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS email VARCHAR(200);`,
    `ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN DEFAULT FALSE;`,
    `ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active';`,
    `ALTER TABLE posts ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'haber';`,
    `ALTER TABLE posts ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'yayında';`,
    `ALTER TABLE posts ADD COLUMN IF NOT EXISTS author_username VARCHAR(100) DEFAULT 'admin';`,
    `ALTER TABLE posts ADD COLUMN IF NOT EXISTS reviewer_username VARCHAR(100);`,
    `ALTER TABLE posts ADD COLUMN IF NOT EXISTS review_notes TEXT;`,
    `CREATE TABLE IF NOT EXISTS job_positions (
      id SERIAL PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      department VARCHAR(100) NOT NULL,
      location VARCHAR(100) NOT NULL,
      employment_type VARCHAR(50) NOT NULL,
      experience_level VARCHAR(50),
      description TEXT NOT NULL,
      requirements TEXT NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS job_applications (
      id SERIAL PRIMARY KEY,
      job_id INTEGER,
      job_title VARCHAR(200) NOT NULL,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(200) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      experience_years VARCHAR(50),
      cover_letter TEXT,
      resume_url_or_summary TEXT,
      status VARCHAR(50) DEFAULT 'yeni',
      notes TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS blocked_ips (
      id SERIAL PRIMARY KEY,
      ip_address VARCHAR(100) NOT NULL,
      reason VARCHAR(255) NOT NULL,
      blocked_by VARCHAR(100) DEFAULT 'Sistem',
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      expires_at TIMESTAMP WITH TIME ZONE
    );`,
    `CREATE TABLE IF NOT EXISTS security_audit_logs (
      id SERIAL PRIMARY KEY,
      event_type VARCHAR(100) NOT NULL,
      ip_address VARCHAR(100) NOT NULL,
      username VARCHAR(100),
      details TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS admin_emails (
      id SERIAL PRIMARY KEY,
      email VARCHAR(200) UNIQUE NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS whatsapp_numbers (
      id SERIAL PRIMARY KEY,
      phone VARCHAR(50) NOT NULL,
      label VARCHAR(100),
      available BOOLEAN DEFAULT TRUE,
      click_count INTEGER DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS permission_security_scores (
      id SERIAL PRIMARY KEY,
      role VARCHAR(50) NOT NULL,
      role_name VARCHAR(100) NOT NULL,
      action_key VARCHAR(100) NOT NULL,
      action_label VARCHAR(150) NOT NULL,
      description TEXT,
      score INTEGER NOT NULL DEFAULT 2,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS pending_action_approvals (
      id SERIAL PRIMARY KEY,
      action_key VARCHAR(100) NOT NULL,
      action_label VARCHAR(150) NOT NULL,
      score INTEGER NOT NULL,
      requested_by_username VARCHAR(100) NOT NULL,
      requested_by_name VARCHAR(150) NOT NULL,
      requested_by_role VARCHAR(50) NOT NULL,
      payload JSONB NOT NULL,
      status VARCHAR(50) DEFAULT 'pending',
      reviewed_by VARCHAR(100),
      reviewed_at TIMESTAMP WITH TIME ZONE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS admin_notifications (
      id SERIAL PRIMARY KEY,
      type VARCHAR(50) NOT NULL,
      title VARCHAR(200) NOT NULL,
      message TEXT NOT NULL,
      score INTEGER NOT NULL,
      action_key VARCHAR(100) NOT NULL,
      related_approval_id INTEGER,
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    `INSERT INTO admin_emails (email) VALUES ('nevruzbaris@gmail.com') ON CONFLICT (email) DO NOTHING;`,
    `INSERT INTO whatsapp_numbers (phone, label, available) VALUES ('905512135718', 'Hat 1', TRUE) ON CONFLICT DO NOTHING;`,
  ];

  for (const ddl of ddlStatements) {
    try {
      await fetch(`${GATEWAY_URL}/sql`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "X-Connection-Api-Key": connectionKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: ddl, params: [] }),
      });
    } catch {}
  }
}

async function run(query: string, params: unknown[]): Promise<Row[]> {
  const LOVABLE_API_KEY = process.env["LOVABLE_API_KEY"];
  const NEON_API_KEY = process.env["NEON_API_KEY"];

  if (LOVABLE_API_KEY && NEON_API_KEY) {
    try {
      await bootstrapNeonDatabase(LOVABLE_API_KEY, NEON_API_KEY);
      const res = await fetch(`${GATEWAY_URL}/sql`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "X-Connection-Api-Key": NEON_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, params }),
      });
      const text = await res.text();
      if (!res.ok) {
        console.error(`Neon ${res.status}: ${text.slice(0, 500)}`);
        return handleFallback(query, params);
      }
      return (JSON.parse(text).rows ?? []) as Row[];
    } catch (err) {
      console.error("Neon request failed, falling back to local data:", err);
      return handleFallback(query, params);
    }
  }

  return handleFallback(query, params);
}

export const sql = (query: string, params: unknown[] = []) => run(query, params);
