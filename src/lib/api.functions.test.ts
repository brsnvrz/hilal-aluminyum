import { beforeEach, describe, expect, it, vi } from "vitest";

const { sql } = vi.hoisted(() => ({ sql: vi.fn() }));
vi.mock("./neon.server", () => ({ sql }));
vi.mock("@tanstack/react-start/server", () => ({
  getCookie: () => "test-session", setCookie: vi.fn(), deleteCookie: vi.fn(),
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      inputValidator: () => builder,
      handler: (fn: (arg: unknown) => unknown) => (arg: unknown) => fn(arg),
    };
    return builder;
  },
}));

import {
  adminDashboard,
  getPosts,
  adminDeleteEmail,
  adminAddWhatsapp,
  adminUpdateSecurityScore,
  adminResolvePendingApproval,
  adminClearNotifications,
  getPublicActiveWhatsapp,
  adminSavePost,
} from "./api.functions";

describe("Neon timestamp ordering regression", () => {
  beforeEach(() => sql.mockReset());

  it("orders public news by the timestamp column, not its JSON output alias", async () => {
    sql.mockResolvedValue([]);
    await getPosts();
    expect(sql).toHaveBeenCalledWith(expect.stringContaining("order by posts.published_at desc, id desc limit 100"));
  });

  it("orders admin quotes and news by their underlying timestamp columns", async () => {
    sql.mockResolvedValueOnce([{ username: "test-admin", role: "super_admin" }]).mockResolvedValue([]);
    await adminDashboard();
    expect(sql).toHaveBeenCalledWith(expect.stringContaining("order by quote_requests.created_at desc, id desc limit 200"));
    expect(sql).toHaveBeenCalledWith(expect.stringContaining("order by posts.published_at desc, id desc limit 100"));
  });

  it("deletes admin email from admin_emails table", async () => {
    sql.mockResolvedValueOnce([{ username: "admin", role: "super_admin" }]).mockResolvedValue([]);
    await adminDeleteEmail({ data: { id: 5 } });
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("delete from admin_emails where id=$1"),
      [5]
    );
  });

  it("inserts new WhatsApp number into whatsapp_numbers table", async () => {
    sql.mockResolvedValueOnce([{ username: "admin", role: "super_admin" }]).mockResolvedValue([]);
    await adminAddWhatsapp({ data: { phone: "905551234567", label: "Fabrika" } });
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("insert into whatsapp_numbers (phone, label) values ($1, $2)"),
      ["905551234567", "Fabrika"]
    );
  });

  it("updates role security score in permission_security_scores table", async () => {
    sql.mockResolvedValueOnce([{ username: "admin", role: "super_admin" }]).mockResolvedValue([]);
    await adminUpdateSecurityScore({
      data: { role: "corporate_communications", action_key: "post_publish", score: 4 },
    });
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("update permission_security_scores set score=$1, updated_at=now() where role=$2 and action_key=$3"),
      [4, "corporate_communications", "post_publish"]
    );
  });

  it("resolves pending approval and executes post action on approval", async () => {
    sql
      .mockResolvedValueOnce([{ username: "admin", role: "super_admin" }]) // auth
      .mockResolvedValueOnce([
        {
          id: 101,
          action_key: "post_publish",
          action_label: "İçerik Yayına Alma: Yeni Ürün",
          score: 5,
          requested_by_username: "editor1",
          requested_by_name: "Editör",
          requested_by_role: "corporate_communications",
          payload: JSON.stringify({ slug: "yeni-urun", title: "Yeni Ürün", excerpt: "Özet", body: "Gövde", image_url: "", category: "haber" }),
          status: "pending",
        },
      ]) // select pending
      .mockResolvedValue([]); // subsequent updates

    const res = await adminResolvePendingApproval({
      data: { id: 101, decision: "approve" },
    });
    expect(res.ok).toBe(true);
    expect(res.decision).toBe("approve");
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("update pending_action_approvals set status='approved'"),
      expect.any(Array)
    );
  });

  it("clears admin notifications", async () => {
    sql.mockResolvedValueOnce([{ username: "admin", role: "super_admin" }]).mockResolvedValue([]);
    const res = await adminClearNotifications();
    expect(res.ok).toBe(true);
    expect(sql).toHaveBeenCalledWith("delete from admin_notifications");
  });

  it("queries only available WhatsApp numbers and formats url", async () => {
    sql.mockResolvedValueOnce([{ id: 2, phone: "905301234567", label: "Satış Hattı", available: true }]);
    const res = await getPublicActiveWhatsapp();
    expect(res.available).toBe(true);
    expect(res.phone).toBe("905301234567");
    expect(res.url).toBe("https://wa.me/905301234567");
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("select id, phone, label, available from whatsapp_numbers where available=true")
    );
  });

  it("returns available=false when all WhatsApp numbers are marked busy", async () => {
    sql.mockResolvedValueOnce([]); // no available row returned
    const res = await getPublicActiveWhatsapp();
    expect(res.available).toBe(false);
    expect(res.url).toBeNull();
  });

  it("handles security score 1-2 by executing action directly without approval or notice", async () => {
    sql
      .mockResolvedValueOnce([{ username: "iletisim", name: "İletişim", role: "corporate_communications" }]) // auth
      .mockResolvedValueOnce([{ score: 2 }]) // security score query
      .mockResolvedValue([]); // insert post & audit log

    const res = await adminSavePost({
      data: {
        title: "Doğrudan Başlık",
        slug: "dogrudan-baslik",
        excerpt: "Özet",
        body: "Gövde metni",
        image_url: "",
        category: "haber",
        status: "taslak",
      },
    });
    expect(res.ok).toBe(true);
    expect((res as any).pendingApproval).toBeUndefined();
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("insert into posts"),
      expect.any(Array)
    );
  });

  it("handles security score 3 by executing action directly AND sending notice to admin", async () => {
    sql
      .mockResolvedValueOnce([{ username: "iletisim", name: "İletişim", role: "corporate_communications" }]) // auth
      .mockResolvedValueOnce([{ score: 3 }]) // score 3
      .mockResolvedValue([]); // insert notification & insert post & audit

    const res = await adminSavePost({
      data: {
        title: "Bildirimli Başlık",
        slug: "bildirimli-baslik",
        excerpt: "Özet",
        body: "Gövde metni",
        image_url: "",
        category: "haber",
        status: "yayında",
      },
    });
    expect(res.ok).toBe(true);
    expect((res as any).pendingApproval).toBeUndefined();
    // Notification inserted for Super Admin
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("insert into admin_notifications"),
      expect.arrayContaining(["score_3_alert", 3])
    );
    // Post is actually inserted
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("insert into posts"),
      expect.any(Array)
    );
  });

  it("handles security score 4-5 by holding action pending approval and creating alert", async () => {
    sql
      .mockResolvedValueOnce([{ username: "pazarlama", name: "Pazarlama", role: "marketing_content" }]) // auth
      .mockResolvedValueOnce([{ score: 4 }]) // score 4
      .mockResolvedValueOnce([{ id: 999 }]) // insert pending approval returning id
      .mockResolvedValue([]); // insert notification & audit

    const res = await adminSavePost({
      data: {
        title: "Onay Bekleyen Yazı",
        slug: "onay-bekleyen-yazi",
        excerpt: "Özet",
        body: "Gövde metni",
        image_url: "",
        category: "haber",
        status: "onay_bekliyor",
      },
    });
    expect(res.ok).toBe(true);
    expect((res as any).pendingApproval).toBe(true);
    // Pending approval row inserted
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("insert into pending_action_approvals"),
      expect.arrayContaining(["post_create", 4, "pazarlama"])
    );
    // Notification inserted for Super Admin
    expect(sql).toHaveBeenCalledWith(
      expect.stringContaining("insert into admin_notifications"),
      expect.arrayContaining(["score_4_5_approval_needed", 4, 999])
    );
    // Posts table was NOT updated/inserted
    expect(sql).not.toHaveBeenCalledWith(
      expect.stringContaining("insert into posts"),
      expect.any(Array)
    );
  });
});