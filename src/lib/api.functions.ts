import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie, deleteCookie, getRequestIP, getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { sql, type UserRole } from "./neon.server";
import {
  sendPasswordOtpEmail,
  sendQuoteReplyEmail,
  sendActionOtpEmail,
  send2FaOtpEmail,
  NOTIFICATION_EMAIL,
} from "./email.server";

export type { UserRole };

export type Sector = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  body: string;
  image_url: string;
  sort: number;
};

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  image_url: string;
  category: "haber" | "basin_bulteni" | "duyuru" | "blog";
  status: "yayında" | "onay_bekliyor" | "taslak" | "reddedildi";
  author_username: string;
  reviewer_username?: string | null;
  review_notes?: string | null;
  published_at: string;
};

export type Quote = {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  product: string;
  message: string;
  status: string;
  created_at: string;
};

export type AdminEmail = { id: number; email: string; created_at: string };
export type WaNumber = { id: number; phone: string; label: string; available: boolean; click_count: number; created_at: string };

export type SecurityScore = {
  id: number;
  role: string;
  role_name: string;
  action_key: string;
  action_label: string;
  description: string;
  score: number;
  updated_at: string;
};

export type PendingApproval = {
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

export type AdminNotification = {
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

export type AdminUser = {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  two_factor_enabled: boolean;
  status: "active" | "inactive";
  created_at: string;
};

export type JobPosition = {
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

export type JobApplication = {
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

export type BlockedIp = {
  id: number;
  ip_address: string;
  reason: string;
  blocked_by: string;
  is_active: boolean;
  created_at: string;
  expires_at: string | null;
};

export type SecurityAuditLog = {
  id: number;
  event_type: string;
  ip_address: string;
  username: string;
  details: string;
  created_at: string;
};

export type AuthUser = {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
};

const COOKIE = "hilal_admin";

// ---------- Helpers & Security ----------
export async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  score: number;
  errors: string[];
  rules: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
} {
  const minLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password);

  let score = 0;
  if (minLength) score++;
  if (hasUpper && hasLower) score++;
  if (hasNumber) score++;
  if (hasSpecial) score++;

  const weakPasswords = ["password", "12345678", "admin123", "hilal123", "123456", "admin2026", "qwerty123"];
  const isCommon = weakPasswords.includes(password.toLowerCase());

  const errors: string[] = [];
  if (!minLength) errors.push("Şifre en az 8 karakter olmalıdır.");
  if (!hasUpper) errors.push("En az bir büyük harf (A-Z) içermelidir.");
  if (!hasLower) errors.push("En az bir küçük harf (a-z) içermelidir.");
  if (!hasNumber) errors.push("En az bir rakam (0-9) içermelidir.");
  if (!hasSpecial) errors.push("En az bir özel karakter (!@#$%^&*...) içermelidir.");
  if (isCommon) errors.push("Yaygın veya tahmin edilmesi kolay bir şifre kullanılamaz.");

  const valid = minLength && hasUpper && hasLower && hasNumber && hasSpecial && !isCommon;
  return {
    valid,
    score,
    errors,
    rules: { minLength, hasUpper, hasLower, hasNumber, hasSpecial },
  };
}

function getClientIp(): string {
  try {
    const ip = getRequestIP();
    if (ip && ip !== "::1" && ip !== "127.0.0.1") return ip;
  } catch {}
  try {
    const forwarded = getRequestHeader("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    const real = getRequestHeader("x-real-ip");
    if (real) return real.trim();
  } catch {}
  return "127.0.0.1";
}

// In-memory failed attempts tracker for brute-force protection
type FailedAttempt = { count: number; firstAttempt: number; lastAttempt: number };
function getFailedAttemptsStore(): Map<string, FailedAttempt> {
  const g = globalThis as unknown as { __hilal_failed_attempts?: Map<string, FailedAttempt> };
  if (!g.__hilal_failed_attempts) g.__hilal_failed_attempts = new Map();
  return g.__hilal_failed_attempts;
}

// 2FA pending session store
type Active2Fa = {
  userId: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  code: string;
  expiresAt: number;
};
function getActive2FaStore(): Map<string, Active2Fa> {
  const g = globalThis as unknown as { __hilal_active_2fa?: Map<string, Active2Fa> };
  if (!g.__hilal_active_2fa) g.__hilal_active_2fa = new Map();
  return g.__hilal_active_2fa;
}

async function recordSecurityAudit(eventType: string, username: string, details: string, ip?: string) {
  const clientIp = ip || getClientIp();
  try {
    await sql(
      "insert into security_audit_logs (event_type, ip_address, username, details) values ($1, $2, $3, $4)",
      [eventType, clientIp, username, details]
    );
  } catch (err) {
    console.warn("Audit log insert error:", err);
  }
}

async function assertIpNotBlocked(ip: string) {
  const rows = await sql("select id, ip_address, reason, expires_at from blocked_ips where ip_address=$1 and is_active=true", [ip]);
  const block = rows[0];
  if (block) {
    const expiresAt = block["expires_at"] ? new Date(String(block["expires_at"])).getTime() : null;
    if (!expiresAt || expiresAt > Date.now()) {
      throw new Error(`Güvenlik Uyarısı: IP adresiniz (${ip}) sistem tarafından engellenmiştir. Sebep: ${block["reason"] || "Şüpheli İstek"}`);
    }
  }
}

// ---------- Authentication & Authorization (RBAC) ----------
async function requireAuth(allowedRoles?: UserRole[]): Promise<AuthUser> {
  const token = getCookie(COOKIE);
  if (!token) throw new Error("Yetkisiz erişim. Lütfen giriş yapınız.");
  const rows = await sql(
    "select u.id, u.username, coalesce(u.name, u.username) as name, coalesce(u.email, '') as email, coalesce(u.role, 'super_admin') as role from admin_sessions s join admin_users u on u.id=s.user_id where s.token=$1 and s.expires_at>now()",
    [token]
  );
  const user = rows[0];
  if (!user) throw new Error("Oturum süresi dolmuş veya geçersiz.");

  const authUser: AuthUser = {
    id: Number(user["id"] || 1),
    username: String(user["username"]),
    name: String(user["name"] || user["username"]),
    email: String(user["email"] || ""),
    role: (user["role"] as UserRole) || "super_admin",
  };

  if (allowedRoles && allowedRoles.length > 0) {
    if (authUser.role !== "super_admin" && !allowedRoles.includes(authUser.role)) {
      throw new Error("Bu işlem için yetkiniz bulunmamaktadır.");
    }
  }

  return authUser;
}

// For backwards compatibility with existing calls and vitest mocks
async function requireAdmin(): Promise<string> {
  const u = await requireAuth();
  return u.username;
}

async function evaluateActionGovernance(
  user: AuthUser,
  actionKey: string,
  actionLabel: string,
  payload: Record<string, unknown>
): Promise<{ proceed: boolean; score: number; status: "direct" | "direct_with_notice" | "pending_approval"; message?: string }> {
  if (user.role === "super_admin") {
    return { proceed: true, score: 0, status: "direct" };
  }

  const rows = await sql(
    "select score from permission_security_scores where role=$1 and action_key=$2 limit 1",
    [user.role, actionKey]
  );
  let score = Number(rows[0]?.["score"] ?? 2);
  if (isNaN(score) || score < 1) score = 2;
  if (score > 5) score = 5;

  const roleLabels: Record<string, string> = {
    corporate_communications: "Kurumsal İletişim",
    marketing_content: "Pazarlama & İçerik",
    hr_manager: "İnsan Kaynakları",
  };
  const roleName = roleLabels[user.role] || user.role;

  if (score <= 2) {
    return { proceed: true, score, status: "direct" };
  }

  if (score === 3) {
    const title = `Yetkili İşlem Bildirimi (Puan 3) - ${actionLabel}`;
    const message = `${user.name} (${roleName}) tarafından '${actionLabel}' işlemi doğrudan gerçekleştirildi.`;
    await sql(
      "insert into admin_notifications (type, title, message, score, action_key) values ($1, $2, $3, $4, $5)",
      ["score_3_alert", title, message, 3, actionKey]
    );
    await recordSecurityAudit("governance_score_3_alert", user.username, message);
    return {
      proceed: true,
      score,
      status: "direct_with_notice",
      message: `İşlem gerçekleştirildi (Süper Admin bilgilendirildi - Puan: 3).`,
    };
  }

  // Scores 4 and 5: Pending approval
  const payloadStr = JSON.stringify(payload);
  const pendingRows = await sql(
    "insert into pending_action_approvals (action_key, action_label, score, requested_by_username, requested_by_name, requested_by_role, payload) values ($1, $2, $3, $4, $5, $6, $7) returning id",
    [actionKey, actionLabel, score, user.username, user.name, user.role, payloadStr]
  );
  const approvalId = Number(pendingRows[0]?.["id"] ?? Date.now());

  const notifTitle = `Onay Bekleyen İşlem Talebi (Puan ${score}) - ${actionLabel}`;
  const notifMsg = `${user.name} (${roleName}) '${actionLabel}' işlemi yapmak istiyor. Güvenlik puanı ${score}/5 olduğundan onayınız beklenmektedir.`;
  await sql(
    "insert into admin_notifications (type, title, message, score, action_key, related_approval_id) values ($1, $2, $3, $4, $5, $6)",
    ["score_4_5_approval_needed", notifTitle, notifMsg, score, actionKey, approvalId]
  );
  await recordSecurityAudit("governance_approval_requested", user.username, notifMsg);

  return {
    proceed: false,
    score,
    status: "pending_approval",
    message: `Bu işlem güvenlik puanı (${score}/5) gereği Süper Admin onayına iletildi. Onaylandıktan sonra yürürlüğe girecektir.`,
  };
}

// ---------- Public News & Posts ----------
export const getPosts = createServerFn({ method: "GET" }).handler(async () =>
  (await sql(
    "select id,slug,title,excerpt,body,image_url,coalesce(category, 'haber') as category,coalesce(status, 'yayında') as status,to_json(published_at) as published_at from posts where coalesce(status, 'yayında') = 'yayında' order by posts.published_at desc, id desc limit 100"
  )) as unknown as Post[],
);

export const getPost = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    const r = await sql(
      "select id,slug,title,excerpt,body,image_url,coalesce(category, 'haber') as category,coalesce(status, 'yayında') as status,to_json(published_at) as published_at from posts where slug=$1 and coalesce(status, 'yayında') = 'yayında' limit 1",
      [data.slug]
    );
    return (r[0] ?? null) as unknown as Post | null;
  });

// ---------- Public Sectors & Quotes ----------
export const getSectors = createServerFn({ method: "GET" }).handler(async () =>
  (await sql("select * from sectors order by sort, id limit 100")) as unknown as Sector[],
);

export const getSector = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().max(100) }).parse(d))
  .handler(async ({ data }) => {
    const r = await sql("select * from sectors where slug=$1 limit 1", [data.slug]);
    return (r[0] ?? null) as unknown as Sector | null;
  });

const quoteSchema = z.object({
  name: z.string().trim().min(2).max(100),
  company: z.string().trim().max(150).default(""),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(30).default(""),
  product: z.string().trim().max(150).default(""),
  message: z.string().trim().max(2000).default(""),
});

export const submitQuote = createServerFn({ method: "POST" })
  .inputValidator((d: z.input<typeof quoteSchema>) => quoteSchema.parse(d))
  .handler(async ({ data }) => {
    await sql("insert into quote_requests (name,company,email,phone,product,message) values ($1,$2,$3,$4,$5,$6)", [
      data.name, data.company, data.email, data.phone, data.product, data.message,
    ]);
    return { ok: true };
  });

// ---------- Public Careers / Job Openings ----------
export const getJobs = createServerFn({ method: "GET" }).handler(async () =>
  (await sql(
    "select id, title, department, location, employment_type, experience_level, description, requirements, is_active, to_json(created_at) as created_at from job_positions where is_active=true order by id desc"
  )) as unknown as JobPosition[],
);

const applicationSchema = z.object({
  job_id: z.number().int().nullable().optional(),
  job_title: z.string().trim().min(2).max(200).default("Genel Başvuru"),
  full_name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(10).max(50),
  experience_years: z.string().trim().max(50).default(""),
  cover_letter: z.string().trim().max(5000).default(""),
  resume_url_or_summary: z.string().trim().max(5000).default(""),
});

export const submitJobApplication = createServerFn({ method: "POST" })
  .inputValidator((d: z.input<typeof applicationSchema>) => applicationSchema.parse(d))
  .handler(async ({ data }) => {
    const ip = getClientIp();
    await assertIpNotBlocked(ip);

    await sql(
      "insert into job_applications (job_id, job_title, full_name, email, phone, experience_years, cover_letter, resume_url_or_summary, status) values ($1, $2, $3, $4, $5, $6, $7, $8, 'yeni')",
      [
        data.job_id ?? null,
        data.job_title,
        data.full_name,
        data.email,
        data.phone,
        data.experience_years,
        data.cover_letter,
        data.resume_url_or_summary,
      ]
    );
    await recordSecurityAudit("job_application_submitted", data.email, `Yeni başvuru: ${data.full_name} (${data.job_title})`, ip);
    return { ok: true };
  });

// ---------- Admin Authentication & 2FA & IP Security ----------
export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d: { username: string; password: string }) =>
    z.object({ username: z.string().max(100), password: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    const ip = getClientIp();
    await assertIpNotBlocked(ip);

    const attemptsMap = getFailedAttemptsStore();
    const attempt = attemptsMap.get(ip) || { count: 0, firstAttempt: Date.now(), lastAttempt: Date.now() };

    // Brute-force protection: check if >= 5 attempts within 15 minutes
    if (attempt.count >= 5 && Date.now() - attempt.firstAttempt < 15 * 60 * 1000) {
      await sql(
        "insert into blocked_ips (ip_address, reason, blocked_by, expires_at) values ($1, $2, $3, now() + interval '30 minutes')",
        [ip, "5 ardışık hatalı şifre denemesi (Otomatik Güvenlik Engeli)", "Sistem (Brute-force Koruması)"]
      );
      await recordSecurityAudit("ip_blocked", data.username, "5 ardışık başarısız oturum açma nedeniyle IP geçici engellendi.", ip);
      return {
        ok: false as const,
        error: "Çok sayıda başarısız giriş denemesi yapıldı. Güvenlik gerekçesiyle IP adresiniz 30 dakika süreyle engellenmiştir.",
      };
    }

    const hash = await sha256(`hilal-admin:${data.password}`);
    const r = await sql(
      "select id, username, coalesce(name, username) as name, coalesce(email, '') as email, coalesce(role, 'super_admin') as role, coalesce(two_factor_enabled, false) as two_factor_enabled from admin_users where (username=$1 or email=$1) and password_hash=$2",
      [data.username, hash]
    );
    const user = r[0];

    if (!user) {
      attempt.count += 1;
      attempt.lastAttempt = Date.now();
      if (attempt.count === 1) attempt.firstAttempt = Date.now();
      attemptsMap.set(ip, attempt);

      await recordSecurityAudit("login_failed", data.username, `Hatalı şifre veya kullanıcı adı denemesi. (Deneme: ${attempt.count})`, ip);

      const remaining = Math.max(0, 5 - attempt.count);
      const remainingMsg = remaining > 0 ? ` (Kalan deneme hakkı: ${remaining})` : " (Hesap güvenliği nedeniyle IP engellenecektir)";

      return {
        ok: false as const,
        error: `Kullanıcı adı veya şifre hatalı.${remainingMsg}`,
      };
    }

    // Reset failed counter on correct credentials
    attemptsMap.delete(ip);

    const authUser: AuthUser = {
      id: Number(user["id"]),
      username: String(user["username"]),
      name: String(user["name"] || user["username"]),
      email: String(user["email"] || ""),
      role: (user["role"] as UserRole) || "super_admin",
    };

    const twoFactorEnabled = Boolean(user["two_factor_enabled"]);

    // If 2FA enabled, issue temporary token and send OTP code
    if (twoFactorEnabled) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const tempToken = crypto.randomUUID();
      const twoFaStore = getActive2FaStore();

      twoFaStore.set(tempToken, {
        userId: authUser.id,
        username: authUser.username,
        name: authUser.name,
        email: authUser.email,
        role: authUser.role,
        code,
        expiresAt: Date.now() + 10 * 60 * 1000,
      });

      const targetEmail = authUser.email || NOTIFICATION_EMAIL;
      await send2FaOtpEmail(code, targetEmail, authUser.name);
      await recordSecurityAudit("2fa_sent", authUser.username, `2FA kodu iletildi: ${targetEmail}`, ip);

      const isDev = !process.env["SMTP_PASS"] && !process.env["RESEND_API_KEY"];
      return {
        ok: false as const,
        requires2FA: true as const,
        tempToken,
        emailHint: targetEmail.replace(/(.{2})(.*)(@.*)/, "$1***$3"),
        devCode: isDev ? code : undefined,
      };
    }

    // Direct login (No 2FA required for this account)
    const token = crypto.randomUUID() + crypto.randomUUID();
    await sql("insert into admin_sessions (token,user_id,expires_at) values ($1,$2, now() + interval '7 days')", [token, user["id"]]);
    setCookie(COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });

    await recordSecurityAudit("login_success", authUser.username, `Oturum açıldı [Rol: ${authUser.role}]`, ip);
    return { ok: true as const, username: authUser.username, role: authUser.role, name: authUser.name };
  });

export const adminVerify2Fa = createServerFn({ method: "POST" })
  .inputValidator((d: { tempToken: string; code: string }) =>
    z.object({ tempToken: z.string().min(10), code: z.string().length(6) }).parse(d))
  .handler(async ({ data }) => {
    const ip = getClientIp();
    await assertIpNotBlocked(ip);

    const store = getActive2FaStore();
    const entry = store.get(data.tempToken);

    if (!entry || entry.expiresAt < Date.now()) {
      throw new Error("Onay kodunun süresi dolmuş veya geçersiz istek. Lütfen tekrar giriş yapınız.");
    }

    if (entry.code !== data.code.trim()) {
      await recordSecurityAudit("2fa_failed", entry.username, "Hatalı 2FA güvenlik kodu girildi.", ip);
      throw new Error("Girdiğiniz 6 haneli 2FA güvenlik kodu hatalı.");
    }

    // Success! Delete temporary entry and issue session
    store.delete(data.tempToken);

    const token = crypto.randomUUID() + crypto.randomUUID();
    await sql("insert into admin_sessions (token,user_id,expires_at) values ($1,$2, now() + interval '7 days')", [token, entry.userId]);
    setCookie(COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });

    await recordSecurityAudit("login_success", entry.username, `2FA doğrulamasıyla oturum açıldı [Rol: ${entry.role}]`, ip);
    return { ok: true as const, username: entry.username, role: entry.role, name: entry.name };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const token = getCookie(COOKIE);
  if (token) await sql("delete from admin_sessions where token=$1", [token]);
  deleteCookie(COOKIE, { path: "/" });
  return { ok: true };
});

export const adminMe = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const user = await requireAuth();
    return {
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch {
    return { username: null, name: null, email: null, role: null };
  }
});

// ---------- RBAC Dashboard Aggregator ----------
export const adminDashboard = createServerFn({ method: "GET" }).handler(async () => {
  const user = await requireAuth();

  // 1. Super Admin: full access to all sections
  if (user.role === "super_admin") {
    const quotes = (await sql(
      "select id,name,company,email,phone,product,message,status,to_json(created_at) as created_at from quote_requests order by quote_requests.created_at desc, id desc limit 200"
    )) as unknown as Quote[];
    const posts = (await sql(
      "select id,slug,title,excerpt,body,image_url,coalesce(category, 'haber') as category,coalesce(status, 'yayında') as status,coalesce(author_username, 'admin') as author_username,reviewer_username,review_notes,to_json(published_at) as published_at from posts order by posts.published_at desc, id desc limit 100"
    )) as unknown as Post[];
    const sectors = (await sql("select * from sectors order by sort, id limit 100")) as unknown as Sector[];
    const emails = (await sql("select * from admin_emails order by id limit 50")) as unknown as AdminEmail[];
    const whatsapp = (await sql("select * from whatsapp_numbers order by id limit 50")) as unknown as WaNumber[];
    const jobs = (await sql(
      "select id, title, department, location, employment_type, experience_level, description, requirements, is_active, to_json(created_at) as created_at from job_positions order by id desc"
    )) as unknown as JobPosition[];
    const applications = (await sql(
      "select id, job_id, job_title, full_name, email, phone, experience_years, cover_letter, resume_url_or_summary, status, notes, to_json(created_at) as created_at from job_applications order by job_applications.created_at desc, id desc"
    )) as unknown as JobApplication[];
    const users = (await sql(
      "select id, username, coalesce(name, username) as name, coalesce(email, '') as email, coalesce(role, 'super_admin') as role, coalesce(two_factor_enabled, false) as two_factor_enabled, coalesce(status, 'active') as status, to_json(created_at) as created_at from admin_users order by id"
    )) as unknown as AdminUser[];
    const blockedIps = (await sql(
      "select id, ip_address, reason, blocked_by, is_active, to_json(created_at) as created_at, to_json(expires_at) as expires_at from blocked_ips order by id desc limit 100"
    )) as unknown as BlockedIp[];
    const auditLogs = (await sql(
      "select id, event_type, ip_address, username, details, to_json(created_at) as created_at from security_audit_logs order by security_audit_logs.created_at desc, id desc limit 100"
    )) as unknown as SecurityAuditLog[];
    const securityScores = (await sql(
      "select id, role, role_name, action_key, action_label, description, score, to_json(updated_at) as updated_at from permission_security_scores order by role, score desc, id"
    )) as unknown as SecurityScore[];
    const rawPending = await sql(
      "select id, action_key, action_label, score, requested_by_username, requested_by_name, requested_by_role, payload, status, reviewed_by, to_json(reviewed_at) as reviewed_at, to_json(created_at) as created_at from pending_action_approvals order by pending_action_approvals.created_at desc, id desc limit 50"
    );
    const pendingApprovals = rawPending.map((r) => ({
      ...r,
      id: Number(r["id"]),
      score: Number(r["score"]),
      payload: typeof r["payload"] === "string" ? JSON.parse(r["payload"] as string) : (r["payload"] || {}),
    })) as unknown as PendingApproval[];
    const notifications = (await sql(
      "select id, type, title, message, score, action_key, related_approval_id, is_read, to_json(created_at) as created_at from admin_notifications order by is_read asc, admin_notifications.created_at desc, id desc limit 50"
    )) as unknown as AdminNotification[];

    return {
      role: user.role,
      user,
      quotes,
      posts,
      sectors,
      emails,
      whatsapp,
      jobs,
      applications,
      users,
      blockedIps,
      auditLogs,
      securityScores,
      pendingApprovals,
      notifications,
    };
  }

  // 2. Kurumsal İletişim Müdürü: Haberler, Basın Bültenleri, Duyurular + Onay Bekleyen İçerikler
  if (user.role === "corporate_communications") {
    const posts = (await sql(
      "select id,slug,title,excerpt,body,image_url,coalesce(category, 'haber') as category,coalesce(status, 'yayında') as status,coalesce(author_username, 'admin') as author_username,reviewer_username,review_notes,to_json(published_at) as published_at from posts order by posts.published_at desc, id desc limit 100"
    )) as unknown as Post[];
    return {
      role: user.role,
      user,
      quotes: [] as Quote[],
      posts,
      sectors: [] as Sector[],
      emails: [] as AdminEmail[],
      whatsapp: [] as WaNumber[],
      jobs: [] as JobPosition[],
      applications: [] as JobApplication[],
      users: [] as AdminUser[],
      blockedIps: [] as BlockedIp[],
      auditLogs: [] as SecurityAuditLog[],
      securityScores: [] as SecurityScore[],
      pendingApprovals: [] as PendingApproval[],
      notifications: [] as AdminNotification[],
    };
  }

  // 3. Pazarlama / İçerik Uzmanı: Sektörler/Ürünler + Kendi Blog/İçerik Taslakları
  if (user.role === "marketing_content") {
    const posts = (await sql(
      "select id,slug,title,excerpt,body,image_url,coalesce(category, 'haber') as category,coalesce(status, 'yayında') as status,coalesce(author_username, 'admin') as author_username,reviewer_username,review_notes,to_json(published_at) as published_at from posts order by posts.published_at desc, id desc limit 100"
    )) as unknown as Post[];
    const sectors = (await sql("select * from sectors order by sort, id limit 100")) as unknown as Sector[];
    return {
      role: user.role,
      user,
      quotes: [] as Quote[],
      posts,
      sectors,
      emails: [] as AdminEmail[],
      whatsapp: [] as WaNumber[],
      jobs: [] as JobPosition[],
      applications: [] as JobApplication[],
      users: [] as AdminUser[],
      blockedIps: [] as BlockedIp[],
      auditLogs: [] as SecurityAuditLog[],
      securityScores: [] as SecurityScore[],
      pendingApprovals: [] as PendingApproval[],
      notifications: [] as AdminNotification[],
    };
  }

  // 4. İK Sorumlusu: Yalnızca "Kariyer / Açık Pozisyonlar" ve "Gelen Başvurular"
  if (user.role === "hr_manager") {
    const jobs = (await sql(
      "select id, title, department, location, employment_type, experience_level, description, requirements, is_active, to_json(created_at) as created_at from job_positions order by id desc"
    )) as unknown as JobPosition[];
    const applications = (await sql(
      "select id, job_id, job_title, full_name, email, phone, experience_years, cover_letter, resume_url_or_summary, status, notes, to_json(created_at) as created_at from job_applications order by job_applications.created_at desc, id desc"
    )) as unknown as JobApplication[];
    return {
      role: user.role,
      user,
      quotes: [] as Quote[],
      posts: [] as Post[],
      sectors: [] as Sector[],
      emails: [] as AdminEmail[],
      whatsapp: [] as WaNumber[],
      jobs,
      applications,
      users: [] as AdminUser[],
      blockedIps: [] as BlockedIp[],
      auditLogs: [] as SecurityAuditLog[],
      securityScores: [] as SecurityScore[],
      pendingApprovals: [] as PendingApproval[],
      notifications: [] as AdminNotification[],
    };
  }

  // Default fallback
  return {
    role: user.role,
    user,
    quotes: [] as Quote[],
    posts: [] as Post[],
    sectors: [] as Sector[],
    emails: [] as AdminEmail[],
    whatsapp: [] as WaNumber[],
    jobs: [] as JobPosition[],
    applications: [] as JobApplication[],
    users: [] as AdminUser[],
    blockedIps: [] as BlockedIp[],
    auditLogs: [] as SecurityAuditLog[],
    securityScores: [] as SecurityScore[],
    pendingApprovals: [] as PendingApproval[],
    notifications: [] as AdminNotification[],
  };
});

// ---------- Quote Management (Super Admin) ----------
export const adminSetQuoteStatus = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number; status: string }) =>
    z.object({ id: z.number().int(), status: z.enum(["yeni", "işlemde", "tamamlandı"]) }).parse(d))
  .handler(async ({ data }) => {
    await requireAuth(["super_admin"]);
    await sql("update quote_requests set status=$1 where id=$2", [data.status, data.id]);
    return { ok: true };
  });

export const adminDeleteQuote = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number }) => z.object({ id: z.number().int() }).parse(d))
  .handler(async ({ data }) => {
    await requireAuth(["super_admin"]);
    await sql("delete from quote_requests where id=$1", [data.id]);
    return { ok: true };
  });

export const adminReplyToQuote = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number; replyBody: string }) =>
    z.object({ id: z.number().int(), replyBody: z.string().trim().min(1).max(5000) }).parse(d))
  .handler(async ({ data }) => {
    await requireAuth(["super_admin"]);
    const rows = await sql("select name, email from quote_requests where id=$1", [data.id]);
    const quote = rows[0];
    if (!quote) throw new Error("Teklif talebi bulunamadı.");
    await sendQuoteReplyEmail(String(quote["email"]), String(quote["name"]), data.replyBody);
    await sql("update quote_requests set status='işlemde' where id=$1 and status='yeni'", [data.id]);
    return { ok: true };
  });

// ---------- Posts & Approval Mechanism ----------
const postSchema = z.object({
  id: z.number().int().optional(),
  slug: z.string().trim().min(2).max(200).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(200),
  excerpt: z.string().max(500),
  body: z.string().max(20000),
  image_url: z.string().max(1000),
  category: z.enum(["haber", "basin_bulteni", "duyuru", "blog"]).default("haber"),
  status: z.enum(["yayında", "onay_bekliyor", "taslak", "reddedildi"]).default("yayında"),
});

export const adminSavePost = createServerFn({ method: "POST" })
  .inputValidator((d: z.input<typeof postSchema>) => postSchema.parse(d))
  .handler(async ({ data }) => {
    const user = await requireAuth(["super_admin", "corporate_communications", "marketing_content"]);

    let finalStatus = data.status;

    // RBAC Rule for Marketing: cannot publish directly without approval!
    if (user.role === "marketing_content") {
      if (data.status === "yayında") {
        throw new Error("Pazarlama / İçerik Uzmanı doğrudan yayına alamaz. Lütfen içeriği 'Onay Bekliyor' veya 'Taslak' olarak kaydediniz.");
      }
      finalStatus = data.status === "onay_bekliyor" ? "onay_bekliyor" : "taslak";
    }

    if (user.role !== "super_admin") {
      const isPublish = finalStatus === "yayında";
      const actionKey = isPublish ? "post_publish" : (data.id ? "post_edit" : "post_create");
      const actionLabel = isPublish ? `İçerik Yayına Alma: ${data.title}` : `İçerik Kaydetme: ${data.title}`;
      const gov = await evaluateActionGovernance(user, actionKey, actionLabel, {
        ...data,
        status: finalStatus,
      });
      if (!gov.proceed) {
        return { ok: true, pendingApproval: true, message: gov.message };
      }
    }

    if (data.id) {
      await sql(
        "update posts set slug=$1,title=$2,excerpt=$3,body=$4,image_url=$5,category=$6,status=$7 where id=$8",
        [data.slug, data.title, data.excerpt, data.body, data.image_url, data.category, finalStatus, data.id]
      );
      await recordSecurityAudit("post_updated", user.username, `İçerik güncellendi: ${data.title} [Durum: ${finalStatus}]`);
    } else {
      await sql(
        "insert into posts (slug,title,excerpt,body,image_url,category,status,author_username) values ($1,$2,$3,$4,$5,$6,$7,$8)",
        [data.slug, data.title, data.excerpt, data.body, data.image_url, data.category, finalStatus, user.username]
      );
      await recordSecurityAudit("post_created", user.username, `Yeni içerik eklendi: ${data.title} [Durum: ${finalStatus}]`);
    }
    return { ok: true };
  });

export const adminReviewPost = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number; action: "onayla" | "reddet" | "taslaga_cevir"; reviewNotes?: string }) =>
    z.object({
      id: z.number().int(),
      action: z.enum(["onayla", "reddet", "taslaga_cevir"]),
      reviewNotes: z.string().max(1000).optional(),
    }).parse(d))
  .handler(async ({ data }) => {
    const user = await requireAuth(["super_admin", "corporate_communications"]);

    const statusMap = {
      onayla: "yayında",
      reddet: "reddedildi",
      taslaga_cevir: "taslak",
    };
    const newStatus = statusMap[data.action];

    await sql(
      "update posts set status=$1, reviewer_username=$2, review_notes=$3 where id=$4",
      [newStatus, user.username, data.reviewNotes || "", data.id]
    );

    await recordSecurityAudit("post_reviewed", user.username, `İçerik onay işlemi: ${data.action} -> ${newStatus} (ID: ${data.id})`);
    return { ok: true, status: newStatus };
  });

export const adminDeletePost = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number }) => z.object({ id: z.number().int() }).parse(d))
  .handler(async ({ data }) => {
    const user = await requireAuth(["super_admin", "corporate_communications"]);
    if (user.role !== "super_admin") {
      const rows = await sql("select title from posts where id=$1", [data.id]);
      const title = rows[0]?.["title"] || `ID #${data.id}`;
      const gov = await evaluateActionGovernance(user, "post_delete", `İçerik Silme: ${title}`, { id: data.id, title });
      if (!gov.proceed) {
        return { ok: true, pendingApproval: true, message: gov.message };
      }
    }
    await sql("delete from posts where id=$1", [data.id]);
    await recordSecurityAudit("post_deleted", user.username, `İçerik silindi (ID: ${data.id})`);
    return { ok: true };
  });

// ---------- Sectors & Products ----------
const sectorSchema = z.object({
  id: z.number().int().optional(),
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(2).max(100),
  summary: z.string().max(500),
  body: z.string().max(10000),
  image_url: z.string().max(1000),
});

export const adminSaveSector = createServerFn({ method: "POST" })
  .inputValidator((d: z.input<typeof sectorSchema>) => sectorSchema.parse(d))
  .handler(async ({ data }) => {
    const user = await requireAuth(["super_admin", "marketing_content"]);
    if (data.id) {
      await sql("update sectors set title=$1,summary=$2,body=$3,image_url=$4 where id=$5", [
        data.title, data.summary, data.body, data.image_url, data.id,
      ]);
    } else {
      const slug = data.slug ?? "";
      await sql(
        "insert into sectors (slug,title,summary,body,image_url,sort) values ($1,$2,$3,$4,$5, coalesce((select max(sort)+1 from sectors),1))",
        [slug, data.title, data.summary, data.body, data.image_url]
      );
    }
    await recordSecurityAudit("sector_saved", user.username, `Sektör/ürün sayfası kaydedildi: ${data.title}`);
    return { ok: true };
  });

// ---------- HR & Career Management ----------
const jobSchema = z.object({
  id: z.number().int().optional(),
  title: z.string().trim().min(2).max(200),
  department: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(100),
  employment_type: z.string().trim().min(2).max(50),
  experience_level: z.string().trim().max(50).default(""),
  description: z.string().trim().min(10).max(10000),
  requirements: z.string().trim().min(10).max(10000),
  is_active: z.boolean().default(true),
});

export const adminSaveJob = createServerFn({ method: "POST" })
  .inputValidator((d: z.input<typeof jobSchema>) => jobSchema.parse(d))
  .handler(async ({ data }) => {
    const user = await requireAuth(["super_admin", "hr_manager"]);
    if (user.role !== "super_admin") {
      const actionKey = "job_manage";
      const actionLabel = data.id ? `İş İlanı Güncelleme: ${data.title}` : `Yeni İş İlanı Açma: ${data.title}`;
      const gov = await evaluateActionGovernance(user, actionKey, actionLabel, data as unknown as Record<string, unknown>);
      if (!gov.proceed) {
        return { ok: true, pendingApproval: true, message: gov.message };
      }
    }
    if (data.id) {
      await sql(
        "update job_positions set title=$1, department=$2, location=$3, employment_type=$4, experience_level=$5, description=$6, requirements=$7 where id=$8",
        [data.title, data.department, data.location, data.employment_type, data.experience_level, data.description, data.requirements, data.id]
      );
      await recordSecurityAudit("job_updated", user.username, `İş ilanı güncellendi: ${data.title}`);
    } else {
      await sql(
        "insert into job_positions (title, department, location, employment_type, experience_level, description, requirements, is_active) values ($1, $2, $3, $4, $5, $6, $7, $8)",
        [data.title, data.department, data.location, data.employment_type, data.experience_level, data.description, data.requirements, data.is_active]
      );
      await recordSecurityAudit("job_created", user.username, `Yeni iş ilanı oluşturuldu: ${data.title}`);
    }
    return { ok: true };
  });

export const adminToggleJob = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number; isActive: boolean }) =>
    z.object({ id: z.number().int(), isActive: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    const user = await requireAuth(["super_admin", "hr_manager"]);
    await sql("update job_positions set is_active=$1 where id=$2", [data.isActive, data.id]);
    await recordSecurityAudit("job_status_toggled", user.username, `İş ilanı durumu değiştirildi (ID: ${data.id}, Aktif: ${data.isActive})`);
    return { ok: true };
  });

export const adminDeleteJob = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number }) => z.object({ id: z.number().int() }).parse(d))
  .handler(async ({ data }) => {
    const user = await requireAuth(["super_admin", "hr_manager"]);
    if (user.role !== "super_admin") {
      const rows = await sql("select title from job_positions where id=$1", [data.id]);
      const title = rows[0]?.["title"] || `ID #${data.id}`;
      const gov = await evaluateActionGovernance(user, "job_delete", `İş İlanı Silme: ${title}`, { id: data.id, title });
      if (!gov.proceed) {
        return { ok: true, pendingApproval: true, message: gov.message };
      }
    }
    await sql("delete from job_positions where id=$1", [data.id]);
    await recordSecurityAudit("job_deleted", user.username, `İş ilanı silindi (ID: ${data.id})`);
    return { ok: true };
  });

export const adminSetApplicationStatus = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number; status: "yeni" | "inceleniyor" | "mülakat" | "olumlu" | "olumsuz"; notes?: string }) =>
    z.object({
      id: z.number().int(),
      status: z.enum(["yeni", "inceleniyor", "mülakat", "olumlu", "olumsuz"]),
      notes: z.string().max(2000).optional(),
    }).parse(d))
  .handler(async ({ data }) => {
    const user = await requireAuth(["super_admin", "hr_manager"]);
    if (user.role !== "super_admin") {
      const rows = await sql("select full_name from job_applications where id=$1", [data.id]);
      const applicant = rows[0]?.["full_name"] || `ID #${data.id}`;
      const gov = await evaluateActionGovernance(
        user,
        "application_status",
        `Başvuru Durumu Güncelleme: ${applicant} -> ${data.status}`,
        data as unknown as Record<string, unknown>
      );
      if (!gov.proceed) {
        return { ok: true, pendingApproval: true, message: gov.message };
      }
    }
    await sql("update job_applications set status=$1, notes=$2 where id=$3", [data.status, data.notes || "", data.id]);
    await recordSecurityAudit("application_status_changed", user.username, `İş başvurusu durumu güncellendi: ${data.status} (ID: ${data.id})`);
    return { ok: true };
  });

export const adminDeleteJobApplication = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number }) => z.object({ id: z.number().int() }).parse(d))
  .handler(async ({ data }) => {
    const user = await requireAuth(["super_admin", "hr_manager"]);
    if (user.role !== "super_admin") {
      const rows = await sql("select full_name from job_applications where id=$1", [data.id]);
      const applicant = rows[0]?.["full_name"] || `ID #${data.id}`;
      const gov = await evaluateActionGovernance(
        user,
        "application_delete",
        `İş Başvurusu Silme: ${applicant}`,
        { id: data.id, applicant }
      );
      if (!gov.proceed) {
        return { ok: true, pendingApproval: true, message: gov.message };
      }
    }
    await sql("delete from job_applications where id=$1", [data.id]);
    await recordSecurityAudit("application_deleted", user.username, `İş başvurusu silindi (ID: ${data.id})`);
    return { ok: true };
  });

// ---------- RBAC User Management (Super Admin Only) ----------
const userSchema = z.object({
  id: z.number().int().optional(),
  username: z.string().trim().min(3).max(50).regex(/^[a-z0-9_-]+$/),
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(200),
  role: z.enum(["super_admin", "corporate_communications", "marketing_content", "hr_manager"]),
  password: z.string().optional(),
  two_factor_enabled: z.boolean().default(false),
  status: z.enum(["active", "inactive"]).default("active"),
});

export const adminListUsers = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth(["super_admin"]);
  return (await sql(
    "select id, username, coalesce(name, username) as name, coalesce(email, '') as email, coalesce(role, 'super_admin') as role, coalesce(two_factor_enabled, false) as two_factor_enabled, coalesce(status, 'active') as status, to_json(created_at) as created_at from admin_users order by id"
  )) as unknown as AdminUser[];
});

export const adminSaveUser = createServerFn({ method: "POST" })
  .inputValidator((d: z.input<typeof userSchema>) => userSchema.parse(d))
  .handler(async ({ data }) => {
    const admin = await requireAuth(["super_admin"]);

    if (data.id) {
      // Update existing user
      await sql(
        "update admin_users set role=$1, status=$2, two_factor_enabled=$3 where id=$4",
        [data.role, data.status, data.two_factor_enabled, data.id]
      );
      if (data.password && data.password.trim().length > 0) {
        const check = validatePasswordStrength(data.password);
        if (!check.valid) {
          throw new Error(`Güçlü şifre politikası ihlali: ${check.errors.join(" ")}`);
        }
        const newHash = await sha256(`hilal-admin:${data.password}`);
        await sql("update admin_users set password_hash=$1 where id=$2", [newHash, data.id]);
      }
      await recordSecurityAudit("user_updated", admin.username, `Kullanıcı yetkileri güncellendi: ${data.username} [Rol: ${data.role}]`);
    } else {
      // Create new user - password is required and must obey policy
      if (!data.password || data.password.trim().length === 0) {
        throw new Error("Yeni kullanıcı için güçlü bir şifre belirlenmelidir.");
      }
      const check = validatePasswordStrength(data.password);
      if (!check.valid) {
        throw new Error(`Güçlü şifre politikası ihlali: ${check.errors.join(" ")}`);
      }
      const hash = await sha256(`hilal-admin:${data.password}`);
      await sql(
        "insert into admin_users (username, name, email, role, password_hash, two_factor_enabled, status) values ($1, $2, $3, $4, $5, $6, $7)",
        [data.username, data.name, data.email, data.role, hash, data.two_factor_enabled, data.status]
      );
      await recordSecurityAudit("user_created", admin.username, `Yeni kullanıcı tanımlandı: ${data.username} [Rol: ${data.role}]`);
    }
    return { ok: true };
  });

export const adminDeleteUser = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number }) => z.object({ id: z.number().int() }).parse(d))
  .handler(async ({ data }) => {
    const admin = await requireAuth(["super_admin"]);
    if (data.id === admin.id) throw new Error("Kendi hesabınızı silemezsiniz.");
    await sql("delete from admin_users where id=$1", [data.id]);
    await recordSecurityAudit("user_deleted", admin.username, `Kullanıcı silindi (ID: ${data.id})`);
    return { ok: true };
  });

export const adminToggleUser2Fa = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number; enabled: boolean }) =>
    z.object({ id: z.number().int(), enabled: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    const admin = await requireAuth(["super_admin"]);
    await sql("update admin_users set two_factor_enabled=$1 where id=$2", [data.enabled, data.id]);
    await recordSecurityAudit("2fa_policy_toggled", admin.username, `2FA durumu güncellendi (Kullanıcı ID: ${data.id}, 2FA: ${data.enabled})`);
    return { ok: true };
  });

// ---------- Security & IP Blocking (Super Admin Only) ----------
export const adminListBlockedIps = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth(["super_admin"]);
  return (await sql(
    "select id, ip_address, reason, blocked_by, is_active, to_json(created_at) as created_at, to_json(expires_at) as expires_at from blocked_ips order by id desc limit 100"
  )) as unknown as BlockedIp[];
});

export const adminBlockIp = createServerFn({ method: "POST" })
  .inputValidator((d: { ip: string; reason: string; durationHours?: number }) =>
    z.object({
      ip: z.string().trim().min(7).max(50),
      reason: z.string().trim().min(3).max(255),
      durationHours: z.number().min(1).max(8760).optional(),
    }).parse(d))
  .handler(async ({ data }) => {
    const admin = await requireAuth(["super_admin"]);
    const expiresAt = data.durationHours
      ? new Date(Date.now() + data.durationHours * 60 * 60 * 1000).toISOString()
      : null;

    await sql(
      "insert into blocked_ips (ip_address, reason, blocked_by, expires_at) values ($1, $2, $3, $4)",
      [data.ip, data.reason, `${admin.username} (Yönetici)`, expiresAt]
    );
    await recordSecurityAudit("ip_blocked_manual", admin.username, `IP adresi elle engellendi: ${data.ip} (${data.reason})`);
    return { ok: true };
  });

export const adminUnblockIp = createServerFn({ method: "POST" })
  .inputValidator((d: { id?: number; ip?: string }) =>
    z.object({ id: z.number().int().optional(), ip: z.string().optional() }).parse(d))
  .handler(async ({ data }) => {
    const admin = await requireAuth(["super_admin"]);
    if (data.id) {
      await sql("update blocked_ips set is_active=false where id=$1", [data.id]);
    } else if (data.ip) {
      await sql("update blocked_ips set is_active=false where ip_address=$1", [data.ip]);
    }
    await recordSecurityAudit("ip_unblocked", admin.username, `IP engeli kaldırıldı: ${data.ip || data.id}`);
    return { ok: true };
  });

export const adminListAuditLogs = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth(["super_admin"]);
  return (await sql(
    "select id, event_type, ip_address, username, details, to_json(created_at) as created_at from security_audit_logs order by security_audit_logs.created_at desc, id desc limit 100"
  )) as unknown as SecurityAuditLog[];
});

// ---------- Settings: Password, Emails & WhatsApp ----------
async function verifyPassword(username: string, password: string): Promise<boolean> {
  const hash = await sha256(`hilal-admin:${password}`);
  const r = await sql("select id from admin_users where username=$1 and password_hash=$2", [username, hash]);
  return Boolean(r && r.length > 0);
}

type ActiveOtp = { code: string; expiresAt: number; username: string };
function getActiveOtpStore(): { current?: ActiveOtp } {
  const g = globalThis as unknown as { __hilal_password_otp?: { current?: ActiveOtp } };
  if (!g.__hilal_password_otp) g.__hilal_password_otp = {};
  return g.__hilal_password_otp;
}

export const adminRequestPasswordOtp = createServerFn({ method: "POST" })
  .inputValidator((d: { oldPassword: string; verifyVia?: string }) =>
    z.object({ oldPassword: z.string().min(1, "Mevcut şifre gereklidir."), verifyVia: z.string().email().optional() }).parse(d))
  .handler(async ({ data }) => {
    const username = await requireAdmin();
    const isValid = await verifyPassword(username, data.oldPassword);
    if (!isValid) throw new Error("Mevcut şifreniz hatalı.");

    let targetEmail = data.verifyVia;
    if (targetEmail) {
      const emailRows = await sql("select email from admin_emails where email=$1 limit 1", [targetEmail]);
      if (!emailRows[0]) throw new Error("Seçilen e-posta adresi kayıtlı değil.");
    } else {
      const emailRows = await sql("select email from admin_emails order by id limit 1");
      targetEmail = emailRows[0] ? String(emailRows[0]["email"]) : NOTIFICATION_EMAIL;
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const store = getActiveOtpStore();
    store.current = { code, expiresAt: Date.now() + 10 * 60 * 1000, username };

    const emailRes = await sendPasswordOtpEmail(code, targetEmail);

    return {
      ok: true,
      email: targetEmail,
      method: emailRes.method,
      devCode: !process.env["SMTP_PASS"] && !process.env["RESEND_API_KEY"] ? code : undefined,
    };
  });

const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Mevcut şifre gereklidir."),
    newPassword: z.string().min(8, "Yeni şifre en az 8 karakter olmalıdır."),
    confirmPassword: z.string().min(8, "Yeni şifre tekrarı en az 8 karakter olmalıdır."),
    code: z.string().length(6, "Onay kodu 6 haneli olmalıdır."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Yeni şifreler birbiriyle eşleşmiyor.",
    path: ["confirmPassword"],
  });

export const adminChangePassword = createServerFn({ method: "POST" })
  .inputValidator((d: z.input<typeof changePasswordSchema>) => changePasswordSchema.parse(d))
  .handler(async ({ data }) => {
    const username = await requireAdmin();

    const store = getActiveOtpStore();
    const active = store.current;

    if (!active || active.expiresAt < Date.now()) {
      throw new Error("Onay kodunun süresi dolmuş veya kod talep edilmemiş. Lütfen yeni bir onay kodu isteyin.");
    }

    if (active.code !== data.code.trim()) {
      throw new Error("Girdiğiniz 6 haneli onay kodu hatalı.");
    }

    const isValid = await verifyPassword(username, data.oldPassword);
    if (!isValid) throw new Error("Mevcut şifreniz hatalı.");

    // Strong password policy verification
    const policy = validatePasswordStrength(data.newPassword);
    if (!policy.valid) {
      throw new Error(`Güçlü şifre politikası ihlali: ${policy.errors.join(" ")}`);
    }

    const newHash = await sha256(`hilal-admin:${data.newPassword}`);
    await sql("update admin_users set password_hash=$1 where username=$2", [newHash, username]);
    await recordSecurityAudit("password_changed", username, "Şifre başarıyla güncellendi.");

    delete store.current;
    return { ok: true };
  });

// ---------- Action OTP (email/whatsapp management) ----------
type ActionOtp = {
  code: string;
  expiresAt: number;
  username: string;
  action: string;
  payload: Record<string, string | number>;
};

function getActionOtpStore(): { current?: ActionOtp } {
  const g = globalThis as unknown as { __hilal_action_otp?: { current?: ActionOtp } };
  if (!g.__hilal_action_otp) g.__hilal_action_otp = {};
  return g.__hilal_action_otp;
}

export const adminListEmails = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  return (await sql("select * from admin_emails order by id limit 50")) as unknown as AdminEmail[];
});

export const adminRequestActionOtp = createServerFn({ method: "POST" })
  .inputValidator((d: { action: string; verifyVia: string; payload: Record<string, string | number> }) =>
    z.object({
      action: z.enum(["add-email", "remove-email", "add-wa", "remove-wa"]),
      verifyVia: z.string().email(),
      payload: z.record(z.union([z.string(), z.number()])),
    }).parse(d))
  .handler(async ({ data }) => {
    const username = await requireAdmin();

    // Güvenlik kuralı: Onay kodu yalnızca kayıtlı yetkili e-posta adreslerine gönderilebilir
    const emailRows = await sql("select email from admin_emails where email=$1 limit 1", [data.verifyVia.trim()]);
    if (!emailRows[0]) throw new Error("Seçilen doğrulama e-postası kayıtlı yetkili listesinde bulunamadı.");

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const store = getActionOtpStore();
    store.current = { code, expiresAt: Date.now() + 10 * 60 * 1000, username, action: data.action, payload: data.payload };

    let detail: string | undefined;
    if (data.action === "add-email" && data.payload["newEmail"]) {
      detail = `Sisteme yeni eklenecek e-posta: ${String(data.payload["newEmail"])}`;
    } else if (data.action === "remove-email") {
      detail = "Sistemden kayıtlı bir yetkili e-postanın kaldırılması talebi.";
    } else if (data.action === "add-wa" && data.payload["phone"]) {
      detail = `Sisteme yeni eklenecek WhatsApp numarası: +${String(data.payload["phone"])}`;
    } else if (data.action === "remove-wa") {
      detail = "Sistemden bir WhatsApp numarasının kaldırılması talebi.";
    }

    await sendActionOtpEmail(data.verifyVia.trim(), code, data.action, detail);
    return {
      ok: true,
      email: data.verifyVia.trim(),
      devCode: !process.env["SMTP_PASS"] && !process.env["RESEND_API_KEY"] ? code : undefined,
    };
  });

export const adminDeleteEmail = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number }) => z.object({ id: z.number().int() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    await sql("delete from admin_emails where id=$1", [data.id]);
    return { ok: true };
  });

export const adminConfirmAddEmail = createServerFn({ method: "POST" })
  .inputValidator((d: { code: string }) => z.object({ code: z.string().length(6) }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const store = getActionOtpStore();
    const active = store.current;
    if (!active || active.expiresAt < Date.now() || active.action !== "add-email") {
      throw new Error("Onay kodunun süresi dolmuş veya işlem başlatılmamış.");
    }
    if (active.code !== data.code.trim()) throw new Error("Onay kodu hatalı.");

    const newEmail = String(active.payload["newEmail"] ?? "").trim();
    if (!newEmail || !newEmail.includes("@")) throw new Error("Geçersiz e-posta.");
    await sql("insert into admin_emails (email) values ($1)", [newEmail]);
    delete store.current;
    return { ok: true };
  });

export const adminConfirmRemoveEmail = createServerFn({ method: "POST" })
  .inputValidator((d: { code: string }) => z.object({ code: z.string().length(6) }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const store = getActionOtpStore();
    const active = store.current;
    if (!active || active.expiresAt < Date.now() || active.action !== "remove-email") {
      throw new Error("Onay kodunun süresi dolmuş veya işlem başlatılmamış.");
    }
    if (active.code !== data.code.trim()) throw new Error("Onay kodu hatalı.");

    const emailId = Number(active.payload["emailId"]);
    await sql("delete from admin_emails where id=$1", [emailId]);
    delete store.current;
    return { ok: true };
  });

// ---------- WhatsApp Numbers ----------
export const getPublicActiveWhatsapp = createServerFn({ method: "GET" }).handler(async () => {
  // Only query available numbers, load-balanced by click count
  const rows = await sql(
    "select id, phone, label, available from whatsapp_numbers where available=true order by click_count asc, id asc limit 1"
  );
  const active = rows[0];
  if (!active) {
    return { available: false, id: null, phone: null, url: null, label: null };
  }
  const cleanPhone = String(active["phone"]).replace(/\D/g, "");
  return {
    available: true,
    id: Number(active["id"]),
    phone: cleanPhone,
    url: `https://wa.me/${cleanPhone}`,
    label: String(active["label"] || ""),
  };
});

export const trackWhatsappClick = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number }) => z.object({ id: z.number().int() }).parse(d))
  .handler(async ({ data }) => {
    await sql("update whatsapp_numbers set click_count=click_count+1 where id=$1", [data.id]);
    return { ok: true };
  });

export const adminListWhatsapp = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  return (await sql("select * from whatsapp_numbers order by id limit 50")) as unknown as WaNumber[];
});

export const adminToggleWhatsapp = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number; available: boolean }) =>
    z.object({ id: z.number().int(), available: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    await sql("update whatsapp_numbers set available=$1 where id=$2", [data.available, data.id]);
    return { ok: true };
  });

export const adminAddWhatsapp = createServerFn({ method: "POST" })
  .inputValidator((d: { phone: string; label?: string }) =>
    z.object({ phone: z.string().min(10), label: z.string().optional() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const phone = data.phone.replace(/\D/g, "");
    const label = (data.label || "").trim();
    await sql("insert into whatsapp_numbers (phone, label) values ($1, $2)", [phone, label]);
    return { ok: true };
  });

export const adminDeleteWhatsapp = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number }) => z.object({ id: z.number().int() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    await sql("delete from whatsapp_numbers where id=$1", [data.id]);
    return { ok: true };
  });

export const adminConfirmAddWhatsapp = createServerFn({ method: "POST" })
  .inputValidator((d: { code: string }) => z.object({ code: z.string().length(6) }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const store = getActionOtpStore();
    const active = store.current;
    if (!active || active.expiresAt < Date.now() || active.action !== "add-wa") {
      throw new Error("Onay kodunun süresi dolmuş veya işlem başlatılmamış.");
    }
    if (active.code !== data.code.trim()) throw new Error("Onay kodu hatalı.");

    const phone = String(active.payload["phone"] ?? "").trim();
    const label = String(active.payload["label"] ?? "").trim();
    await sql("insert into whatsapp_numbers (phone, label) values ($1, $2)", [phone, label]);
    delete store.current;
    return { ok: true };
  });

export const adminConfirmRemoveWhatsapp = createServerFn({ method: "POST" })
  .inputValidator((d: { code: string }) => z.object({ code: z.string().length(6) }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const store = getActionOtpStore();
    const active = store.current;
    if (!active || active.expiresAt < Date.now() || active.action !== "remove-wa") {
      throw new Error("Onay kodunun süresi dolmuş veya işlem başlatılmamış.");
    }
    if (active.code !== data.code.trim()) throw new Error("Onay kodu hatalı.");

    const waId = Number(active.payload["waId"]);
    await sql("delete from whatsapp_numbers where id=$1", [waId]);
    delete store.current;
    return { ok: true };
  });

// ---------- Role Governance & Security Scores (Super Admin Only) ----------
export const adminListSecurityScores = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth(["super_admin"]);
  return (await sql(
    "select id, role, role_name, action_key, action_label, description, score, to_json(updated_at) as updated_at from permission_security_scores order by role, score desc, id"
  )) as unknown as SecurityScore[];
});

export const adminUpdateSecurityScore = createServerFn({ method: "POST" })
  .inputValidator((d: { role: string; action_key: string; score: number }) =>
    z.object({
      role: z.string().min(1),
      action_key: z.string().min(1),
      score: z.number().int().min(1).max(5),
    }).parse(d))
  .handler(async ({ data }) => {
    const admin = await requireAuth(["super_admin"]);
    await sql(
      "update permission_security_scores set score=$1, updated_at=now() where role=$2 and action_key=$3",
      [data.score, data.role, data.action_key]
    );
    await recordSecurityAudit(
      "security_score_updated",
      admin.username,
      `Yetki güvenlik puanı güncellendi: ${data.role} -> ${data.action_key} = ${data.score}`
    );
    return { ok: true, score: data.score };
  });

export const adminListPendingApprovals = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth(["super_admin"]);
  const rows = await sql(
    "select id, action_key, action_label, score, requested_by_username, requested_by_name, requested_by_role, payload, status, reviewed_by, to_json(reviewed_at) as reviewed_at, to_json(created_at) as created_at from pending_action_approvals order by pending_action_approvals.created_at desc, id desc limit 100"
  );
  return rows.map((r) => ({
    ...r,
    id: Number(r["id"]),
    score: Number(r["score"]),
    payload: typeof r["payload"] === "string" ? JSON.parse(r["payload"] as string) : (r["payload"] || {}),
  })) as unknown as PendingApproval[];
});

export const adminResolvePendingApproval = createServerFn({ method: "POST" })
  .inputValidator((d: { id: number; decision: "approve" | "reject"; reviewNotes?: string }) =>
    z.object({
      id: z.number().int(),
      decision: z.enum(["approve", "reject"]),
      reviewNotes: z.string().max(1000).optional(),
    }).parse(d))
  .handler(async ({ data }) => {
    const admin = await requireAuth(["super_admin"]);
    const rows = await sql(
      "select id, action_key, action_label, score, requested_by_username, requested_by_name, requested_by_role, payload, status from pending_action_approvals where id=$1 limit 1",
      [data.id]
    );
    const pending = rows[0];
    if (!pending) throw new Error("Onay talebi bulunamadı.");
    if (pending["status"] !== "pending") {
      throw new Error(`Bu talep zaten önceden karara bağlanmış (${pending["status"]}).`);
    }

    const payload = (typeof pending["payload"] === "string" ? JSON.parse(pending["payload"] as string) : (pending["payload"] || {})) as Record<string, any>;
    const actionKey = String(pending["action_key"]);
    const actionLabel = String(pending["action_label"]);
    const requestedBy = String(pending["requested_by_username"]);

    if (data.decision === "approve") {
      // Execute the pending action safely based on actionKey
      if (actionKey === "post_create" || actionKey === "post_edit" || actionKey === "post_publish") {
        const status = actionKey === "post_publish" ? "yayında" : (payload.status || "yayında");
        if (payload.id) {
          await sql(
            "update posts set slug=$1,title=$2,excerpt=$3,body=$4,image_url=$5,category=$6,status=$7 where id=$8",
            [payload.slug, payload.title, payload.excerpt, payload.body, payload.image_url, payload.category, status, payload.id]
          );
        } else {
          await sql(
            "insert into posts (slug,title,excerpt,body,image_url,category,status,author_username) values ($1,$2,$3,$4,$5,$6,$7,$8)",
            [payload.slug, payload.title, payload.excerpt, payload.body, payload.image_url, payload.category, status, requestedBy]
          );
        }
      } else if (actionKey === "post_delete") {
        await sql("delete from posts where id=$1", [payload.id]);
      } else if (actionKey === "job_manage") {
        if (payload.id) {
          await sql(
            "update job_positions set title=$1, department=$2, location=$3, employment_type=$4, experience_level=$5, description=$6, requirements=$7 where id=$8",
            [payload.title, payload.department, payload.location, payload.employment_type, payload.experience_level, payload.description, payload.requirements, payload.id]
          );
        } else {
          await sql(
            "insert into job_positions (title, department, location, employment_type, experience_level, description, requirements, is_active) values ($1, $2, $3, $4, $5, $6, $7, $8)",
            [payload.title, payload.department, payload.location, payload.employment_type, payload.experience_level, payload.description, payload.requirements, payload.is_active ?? true]
          );
        }
      } else if (actionKey === "job_delete") {
        await sql("delete from job_positions where id=$1", [payload.id]);
      } else if (actionKey === "application_status") {
        await sql("update job_applications set status=$1, notes=$2 where id=$3", [payload.status, payload.notes || "", payload.id]);
      } else if (actionKey === "application_delete") {
        await sql("delete from job_applications where id=$1", [payload.id]);
      }

      await sql(
        "update pending_action_approvals set status='approved', reviewed_by=$1, reviewed_at=now() where id=$2",
        [admin.username, data.id]
      );
      await sql("update admin_notifications set is_read=true where related_approval_id=$1", [data.id]);
      await sql(
        "insert into admin_notifications (type, title, message, score, action_key, related_approval_id, is_read) values ($1, $2, $3, $4, $5, $6, true)",
        ["action_approved", `Talep Onaylandı: ${actionLabel}`, `${admin.username} tarafından '${actionLabel}' işlemi onaylandı ve yürürlüğe girdi.`, Number(pending["score"]), actionKey, data.id]
      );
      await recordSecurityAudit("pending_action_approved", admin.username, `'${actionLabel}' talebi onaylandı (Talep Eden: ${requestedBy})`);
    } else {
      // Rejected
      await sql(
        "update pending_action_approvals set status='rejected', reviewed_by=$1, reviewed_at=now() where id=$2",
        [admin.username, data.id]
      );
      await sql("update admin_notifications set is_read=true where related_approval_id=$1", [data.id]);
      await sql(
        "insert into admin_notifications (type, title, message, score, action_key, related_approval_id, is_read) values ($1, $2, $3, $4, $5, $6, true)",
        ["action_rejected", `Talep Reddedildi: ${actionLabel}`, `${admin.username} tarafından '${actionLabel}' işlemi reddedildi.${data.reviewNotes ? ` Not: ${data.reviewNotes}` : ""}`, Number(pending["score"]), actionKey, data.id]
      );
      await recordSecurityAudit("pending_action_rejected", admin.username, `'${actionLabel}' talebi reddedildi (Talep Eden: ${requestedBy})`);
    }

    return { ok: true, decision: data.decision };
  });

export const adminListNotifications = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth(["super_admin"]);
  return (await sql(
    "select id, type, title, message, score, action_key, related_approval_id, is_read, to_json(created_at) as created_at from admin_notifications order by is_read asc, admin_notifications.created_at desc, id desc limit 100"
  )) as unknown as AdminNotification[];
});

export const adminMarkNotificationRead = createServerFn({ method: "POST" })
  .inputValidator((d: { id?: number }) => z.object({ id: z.number().int().optional() }).parse(d))
  .handler(async ({ data }) => {
    await requireAuth(["super_admin"]);
    if (data.id) {
      await sql("update admin_notifications set is_read=true where id=$1", [data.id]);
    } else {
      await sql("update admin_notifications set is_read=true where is_read=false");
    }
    return { ok: true };
  });

export const adminClearNotifications = createServerFn({ method: "POST" }).handler(async () => {
  await requireAuth(["super_admin"]);
  await sql("delete from admin_notifications");
  return { ok: true };
});
