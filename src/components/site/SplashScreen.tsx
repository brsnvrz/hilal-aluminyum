import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import emblem from "@/assets/brand/hilal-mark.png";
import wordmark from "@/assets/brand/hilal-aluminyum-logo.png";

const DURATION = 2600;

// Mobil uygulamadaki (HilalSplashScreen) metinlerle birebir.
const TEXTS: Record<string, { tagline: string; connecting: string }> & {
  tr: { tagline: string; connecting: string };
} = {
  tr: { tagline: "1986'dan Beri Alüminyumda Güç ve Estetik", connecting: "hilal.com.tr bağlanıyor..." },
  en: { tagline: "Strength & Aesthetics in Aluminum Since 1986", connecting: "Connecting to hilal.com.tr..." },
  ru: { tagline: "Сила и эстетика алюминия с 1986 года", connecting: "Подключение к hilal.com.tr..." },
  ar: { tagline: "القوة والجمال في الألمنيوم منذ عام 1986", connecting: "جارٍ الاتصال بـ hilal.com.tr..." },
  de: { tagline: "Stärke & Ästhetik in Aluminium seit 1986", connecting: "Verbindung zu hilal.com.tr..." },
  fa: { tagline: "قدرت و زیبایی در آلومینیوم از سال ۱۹۸۶", connecting: "در حال اتصال به hilal.com.tr..." },
};

export function SplashScreen() {
  const { language } = useLanguage();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(false), DURATION + 100);
    return () => window.clearTimeout(id);
  }, []);

  if (!visible) return null;
  const txt = TEXTS[language] ?? TEXTS.tr;

  return (
    <div
      className="hilal-splash"
      role="status"
      aria-label="Hilal Alüminyum"
      onClick={() => setVisible(false)}
    >
      <div className="hilal-splash__rings" aria-hidden="true">
        <svg width="0" height="0">
          <circle cx="0" cy="0" r="140" fill="none" stroke="rgba(255,208,34,0.10)" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="210" fill="none" stroke="rgba(25,169,106,0.16)" strokeWidth="1.2" />
          <circle cx="0" cy="0" r="290" fill="none" stroke="rgba(255,208,34,0.10)" strokeWidth="1.5" />
          <g className="hs-spin-a">
            <circle cx="140" cy="0" r="4.5" fill="rgba(255,208,34,0.85)" />
          </g>
          <g className="hs-spin-b">
            <circle cx="210" cy="0" r="3.5" fill="rgba(255,208,34,0.85)" />
          </g>
        </svg>
      </div>

      <div className="hilal-splash__content">
        <div className="hs-emblem">
          <div className="hs-halo" />
          <div className="hs-emblem-img">
            <img src={emblem} alt="" />
          </div>
        </div>

        <div className="hs-word">
          <div className="hs-logo-card">
            <img src={wordmark} alt="Hilal Alüminyum" />
          </div>
          <p className="hs-tagline">{txt.tagline}</p>
          <span className="hs-pill">www.hilal.com.tr</span>
        </div>

        <div className="hs-bar-wrap">
          <div className="hs-bar">
            <div className="hs-bar-fill" />
          </div>
          <p className="hs-connecting">{txt.connecting}</p>
        </div>
      </div>
    </div>
  );
}
