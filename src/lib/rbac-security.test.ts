import { describe, expect, it } from "vitest";
import { validatePasswordStrength, sha256 } from "./api.functions";

describe("Strong Password Policy", () => {
  it("rejects passwords under 8 characters", () => {
    const res = validatePasswordStrength("Ab1!");
    expect(res.valid).toBe(false);
    expect(res.errors).toContain("Şifre en az 8 karakter olmalıdır.");
  });

  it("rejects passwords missing uppercase letters", () => {
    const res = validatePasswordStrength("hilal2026!al");
    expect(res.valid).toBe(false);
    expect(res.errors).toContain("En az bir büyük harf (A-Z) içermelidir.");
  });

  it("rejects passwords missing numbers", () => {
    const res = validatePasswordStrength("HilalAluminyum!");
    expect(res.valid).toBe(false);
    expect(res.errors).toContain("En az bir rakam (0-9) içermelidir.");
  });

  it("rejects passwords missing special characters", () => {
    const res = validatePasswordStrength("HilalAluminyum2026");
    expect(res.valid).toBe(false);
    expect(res.errors).toContain("En az bir özel karakter (!@#$%^&*...) içermelidir.");
  });

  it("rejects commonly known weak passwords", () => {
    const res = validatePasswordStrength("admin123");
    expect(res.valid).toBe(false);
  });

  it("approves strong passwords fulfilling all requirements", () => {
    const res = validatePasswordStrength("AdminHilal2026!");
    expect(res.valid).toBe(true);
    expect(res.score).toBe(4);
    expect(res.errors).toHaveLength(0);
  });
});

describe("Password Hashing", () => {
  it("correctly hashes password with sha256", async () => {
    const hash = await sha256("hilal-admin:AdminHilal2026!");
    expect(hash).toBe("05a7b53eb692a576e096b473f758ade92c0f7a306bc53da0018ffc9d72d42fb9");
  });
});
