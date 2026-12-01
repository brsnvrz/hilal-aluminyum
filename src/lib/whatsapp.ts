import type { Language } from "@/lib/i18n";

export interface WhatsappTarget {
  phone: string; // E.164 digits without '+' for wa.me
  displayPhone: string;
  label: string;
  defaultMessage: string;
}

/**
 * Dil bazlı WhatsApp yönlendirme numaraları.
 * Sitenin seçili diline göre WhatsApp butonuna basıldığında ilgili temsilciye yönlendirir.
 */
export const LANGUAGE_WHATSAPP_MAP: Record<Language, WhatsappTarget> = {
  tr: {
    phone: "905512135718",
    displayPhone: "0551 213 57 18",
    label: "Türkçe Müşteri Temsilcisi",
    defaultMessage: "Merhaba, Hilal Alüminyum web sitesinden ulaşıyorum. Bilgi ve teklif almak istiyorum.",
  },
  en: {
    phone: "905512135718",
    displayPhone: "0551 213 57 18",
    label: "English Export Representative",
    defaultMessage: "Hello, I am contacting you from the Hilal Aluminium website. I would like to request information and a quote.",
  },
  ar: {
    phone: "9054439403852",
    displayPhone: "0544 394 03 852",
    label: "ممثل المبيعات (العربية)",
    defaultMessage: "مرحباً، أتواصل معكم عبر موقع هلال للألمنيوم. أود الاستفسار وطلب عرض سعر.",
  },
  ru: {
    phone: "905301770988",
    displayPhone: "0530 177 09 88",
    label: "Представитель по продажам (Русский)",
    defaultMessage: "Здравствуйте! Я пишу с сайта Hilal Aluminium. Хотел(а) бы получить информацию и расчет стоимости.",
  },
  de: {
    phone: "905512135718",
    displayPhone: "0551 213 57 18",
    label: "Export-Kundenservice (Deutsch)",
    defaultMessage: "Hallo, ich kontaktiere Sie über die Website von Hilal Aluminium und möchte ein Angebot anfragen.",
  },
  fa: {
    phone: "905512135718",
    displayPhone: "0551 213 57 18",
    label: "کارشناس فروش (فارسی)",
    defaultMessage: "سلام، از طریق وب‌سایت هلال آلومینیوم با شما تماس می‌گیرم. مایل به دریافت مشاوره و پیش‌فاکتور هستم.",
  },
};

export function getWhatsappTarget(
  language: Language,
  activeDbWhatsapp?: { available?: boolean; phone?: string | null; label?: string | null } | null
): WhatsappTarget {
  // Türkçe seçiliyken yönetim panelindeki aktif WhatsApp hattı varsa öncelikli kullanılır
  if (language === "tr" && activeDbWhatsapp?.available && activeDbWhatsapp.phone) {
    const clean = activeDbWhatsapp.phone.replace(/\D/g, "");
    if (clean.length >= 10) {
      return {
        phone: clean,
        displayPhone: `+${clean}`,
        label: activeDbWhatsapp.label || LANGUAGE_WHATSAPP_MAP.tr.label,
        defaultMessage: LANGUAGE_WHATSAPP_MAP.tr.defaultMessage,
      };
    }
  }
  return LANGUAGE_WHATSAPP_MAP[language] ?? LANGUAGE_WHATSAPP_MAP.tr;
}

export function buildWhatsappUrl(
  language: Language,
  customMessage?: string,
  activeDbWhatsapp?: { available?: boolean; phone?: string | null; label?: string | null } | null
): string {
  const target = getWhatsappTarget(language, activeDbWhatsapp);
  const text = (customMessage ?? target.defaultMessage).trim();
  const base = `https://wa.me/${target.phone}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
