import "./env.server";
import nodemailer from "nodemailer";

export const NOTIFICATION_EMAIL = process.env["ADMIN_NOTIFICATION_EMAIL"] || "nevruzbaris@gmail.com";

interface SendMailParams {
  to: string;
  subject: string;
  textContent: string;
  htmlContent: string;
}

/**
 * Gönderici E-posta Motoru:
 * 1. Eğer Gmail App Password veya SMTP tanımlıysa -> %100 Ücretsiz Gmail SMTP üzerinden dünyadaki tüm e-postalara gönderir.
 * 2. Eğer Resend tanımlıysa -> Resend API üzerinden dener.
 * 3. Fallback -> Konsola yazar ve test/geliştirme modunda devam eder.
 */
async function sendMailTransport({ to, subject, textContent, htmlContent }: SendMailParams): Promise<{ success: boolean; method: string; error?: string }> {
  const smtpUser = (process.env["SMTP_USER"] || process.env["GMAIL_USER"])?.trim();
  const rawPass = (process.env["SMTP_PASS"] || process.env["GMAIL_APP_PASSWORD"])?.trim();
  const smtpPass = rawPass ? rawPass.replace(/\s+/g, "") : ""; // Google 16 haneli uygulama şifresindeki boşlukları temizler
  const isGmail = smtpUser?.includes("@gmail.com");

  // 1. ÖNCELİK: Gmail SMTP veya Özel SMTP (Dünyadaki tüm yeni maillere ücretsiz teslimat sağlar)
  if (smtpUser && smtpPass) {
    try {
      const transporter = isGmail
        ? nodemailer.createTransport({
            service: "gmail",
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          })
        : nodemailer.createTransport({
            host: process.env["SMTP_HOST"] || "smtp.gmail.com",
            port: Number(process.env["SMTP_PORT"] || 465),
            secure: Number(process.env["SMTP_PORT"] || 465) === 465,
            auth: { user: smtpUser, pass: smtpPass },
          });

      await transporter.sendMail({
        from: `"Hilal Alüminyum" <${smtpUser}>`,
        to,
        subject,
        text: textContent,
        html: htmlContent,
      });

      console.log(`[EMAIL-GMAIL-SMTP] Başarıyla gönderildi -> Alıcı: ${to}`);
      return { success: true, method: "gmail-smtp" };
    } catch (err) {
      console.warn(`[EMAIL-GMAIL-SMTP] Gönderim hatası:`, err);
      // SMTP başarısız olursa Resend'i dene
    }
  }

  // 2. ÖNCELİK: Resend API
  const RESEND_API_KEY = process.env["RESEND_API_KEY"];
  if (RESEND_API_KEY) {
    try {
      const from = process.env["RESEND_FROM"] || "Hilal Alüminyum <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject,
          text: textContent,
          html: htmlContent,
        }),
      });

      if (res.ok) {
        console.log(`[EMAIL-RESEND] Başarıyla gönderildi -> Alıcı: ${to}`);
        return { success: true, method: "resend" };
      }

      const errText = await res.text();
      console.warn(`[EMAIL-RESEND] Hata (Resend test modunda sadece kendi mailine izin verir):`, errText);
    } catch (err) {
      console.warn(`[EMAIL-RESEND] Bağlantı hatası:`, err);
    }
  }

  // 3. Fallback: Konsola loglama
  console.log(`\n======================================================`);
  console.log(`[HİLAL ALÜMİNYUM GÜVENLİK / TEST E-POSTASI]`);
  console.log(`[Alıcı]: ${to}`);
  console.log(`[Konu]: ${subject}`);
  console.log(`[İçerik]:\n${textContent}`);
  console.log(`======================================================\n`);

  return { success: true, method: "console" };
}

export async function sendPasswordOtpEmail(
  code: string,
  to: string = NOTIFICATION_EMAIL
): Promise<{ success: boolean; method: string; error?: string }> {
  const subject = `Hilal Alüminyum - Şifre Değiştirme Onay Kodu: ${code}`;
  const textContent = `Hilal Alüminyum Yönetici Paneli\n\nŞifre değiştirme talebiniz için onay kodunuz: ${code}\nBu kod 10 dakika süreyle geçerlidir.\n\nHilal Alüminyum San. ve Tic. Ltd. Şti.\n`;

  const htmlContent = `
<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8"><title>Şifre Değiştirme Onay Kodu</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f5f7; margin: 0; padding: 24px; color: #1e293b;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <tr>
      <td style="background-color: #0f172a; padding: 28px 32px; text-align: left;">
        <span style="color: #ffffff; font-size: 20px; font-weight: 800;">HİLAL ALÜMİNYUM</span>
        <span style="display: block; color: #f59e0b; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; margin-top: 4px;">Yönetim Paneli Güvenliği</span>
      </td>
    </tr>
    <tr>
      <td style="padding: 36px 32px;">
        <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 16px 0;">Yönetici Şifre Değiştirme Onayı</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px 0;">
          Yönetici panelinde şifre değişikliği talebinde bulundunuz. Onay kodunuz:
        </p>
        <div style="background-color: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 0.25em; color: #0f172a; font-family: monospace;">${code}</span>
          <p style="font-size: 12px; color: #64748b; margin: 8px 0 0 0;">Bu kod <strong>10 dakika</strong> süreyle geçerlidir.</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return sendMailTransport({ to, subject, textContent, htmlContent });
}

const ACTION_LABELS: Record<string, string> = {
  "add-email": "Yeni E-posta Ekleme",
  "remove-email": "E-posta Kaldırma",
  "add-wa": "WhatsApp Numarası Ekleme",
  "remove-wa": "WhatsApp Numarası Kaldırma",
};

export async function sendActionOtpEmail(
  to: string,
  code: string,
  action: string,
  detail?: string
): Promise<{ success: boolean; method: string }> {
  const actionLabel = ACTION_LABELS[action] ?? "İşlem Onayı";
  const subject = `Hilal Alüminyum - ${actionLabel} Onay Kodu: ${code}`;
  const textContent = `Hilal Alüminyum Yönetici Paneli\n\n${actionLabel} işlemi için onay kodunuz: ${code}\n${detail ? `İşlem Detayı: ${detail}\n` : ""}Bu kod 10 dakika süreyle geçerlidir.\n\nHilal Alüminyum San. ve Tic. Ltd. Şti.\n`;

  const htmlContent = `
<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8"><title>${actionLabel} Onay Kodu</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f5f7; margin: 0; padding: 24px; color: #1e293b;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <tr>
      <td style="background-color: #0f172a; padding: 28px 32px;">
        <span style="color: #ffffff; font-size: 20px; font-weight: 800;">HİLAL ALÜMİNYUM</span>
        <span style="display: block; color: #f59e0b; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; margin-top: 4px;">${actionLabel}</span>
      </td>
    </tr>
    <tr>
      <td style="padding: 36px 32px;">
        <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 16px;">${actionLabel} Onayı</h2>
        ${
          detail
            ? `<div style="background-color: #f1f5f9; border-left: 4px solid #0284c7; padding: 12px 16px; border-radius: 6px; margin-bottom: 20px; font-size: 13px; color: #0f172a; line-height: 1.5;"><strong>İşlem Detayı:</strong> ${detail}</div>`
            : ""
        }
        <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px;">Bu işlemi onaylayıp tamamlamak için aşağıdaki 6 haneli güvenlik kodunu kullanınız:</p>
        <div style="background-color: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 0.25em; color: #0f172a; font-family: monospace;">${code}</span>
          <p style="font-size: 12px; color: #64748b; margin: 8px 0 0;">Bu kod <strong>10 dakika</strong> süreyle geçerlidir.</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return sendMailTransport({ to, subject, textContent, htmlContent });
}

export async function sendQuoteReplyEmail(
  to: string,
  customerName: string,
  replyBody: string
): Promise<{ success: boolean; method: string }> {
  const subject = "Hilal Alüminyum - Teklif Talebinize Yanıt";
  const textContent = `Sayın ${customerName},\n\nTeklif talebiniz incelenmiş olup yanıtımız aşağıdadır:\n\n${replyBody}\n\nSaygılarımızla,\nHilal Alüminyum San. ve Tic. Ltd. Şti.\n`;

  const htmlContent = `
<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8"><title>Teklif Talebi Yanıtı</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f5f7; margin: 0; padding: 24px; color: #1e293b;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">
    <tr>
      <td style="background-color: #0f172a; padding: 28px 32px;">
        <span style="color: #ffffff; font-size: 20px; font-weight: 800;">HİLAL ALÜMİNYUM</span>
        <span style="display: block; color: #38bdf8; font-size: 11px; font-weight: 700; text-transform: uppercase; margin-top: 4px;">Müşteri İletişim & Teklif</span>
      </td>
    </tr>
    <tr>
      <td style="padding: 36px 32px;">
        <h2 style="font-size: 18px; font-weight: 700; color: #0f172a;">Sayın ${customerName},</h2>
        <div style="font-size: 14px; line-height: 1.7; color: #334155; white-space: pre-wrap; margin: 20px 0;">${replyBody}</div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return sendMailTransport({ to, subject, textContent, htmlContent });
}

export async function send2FaOtpEmail(
  code: string,
  to: string = NOTIFICATION_EMAIL,
  username: string = "Yönetici"
): Promise<{ success: boolean; method: string; error?: string }> {
  const subject = `Hilal Alüminyum - 2FA Giriş Doğrulama Kodu: ${code}`;
  const textContent = `Hilal Alüminyum Yönetim Paneli - 2FA Giriş Doğrulaması\n\nSayın ${username},\nYönetim paneline giriş yapabilmeniz için gereken 2 adımlı doğrulama (2FA) kodunuz: ${code}\nBu kod 10 dakika süreyle geçerlidir.\n\nHilal Alüminyum San. ve Tic. Ltd. Şti.\n`;

  const htmlContent = `
<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8"><title>2FA Giriş Doğrulama Kodu</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f5f7; margin: 0; padding: 24px; color: #1e293b;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">
    <tr>
      <td style="background-color: #0f172a; padding: 28px 32px;">
        <span style="color: #ffffff; font-size: 20px; font-weight: 800;">HİLAL ALÜMİNYUM</span>
        <span style="display: block; color: #38bdf8; font-size: 11px; font-weight: 700; text-transform: uppercase; margin-top: 4px;">İki Aşamalı Güvenlik (2FA)</span>
      </td>
    </tr>
    <tr>
      <td style="padding: 36px 32px;">
        <h2 style="font-size: 18px; font-weight: 700; color: #0f172a;">Panel Giriş Doğrulama Kodu</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #475569;">
          Sayın <strong>${username}</strong>, yönetim sistemine erişim için iki adımlı güvenlik doğrulaması devrededir. Girişinizi tamamlamak için aşağıdaki 6 haneli kodu giriniz:
        </p>
        <div style="background-color: #f0fdf4; border: 2px dashed #86efac; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="font-size: 34px; font-weight: 800; letter-spacing: 0.25em; color: #166534; font-family: monospace;">${code}</span>
          <p style="font-size: 12px; color: #15803d; margin: 8px 0 0 0;">Bu kod <strong>10 dakika</strong> süreyle geçerlidir.</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return sendMailTransport({ to, subject, textContent, htmlContent });
}
