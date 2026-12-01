import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Language = "tr" | "en" | "ar" | "ru" | "de" | "fa";

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  flagTitle: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "tr", name: "Türkçe", nativeName: "Türkçe", dir: "ltr", flagTitle: "Türkiye" },
  { code: "en", name: "İngilizce", nativeName: "English", dir: "ltr", flagTitle: "English" },
  { code: "ar", name: "Arapça", nativeName: "العربية", dir: "rtl", flagTitle: "العربية" },
  { code: "ru", name: "Rusça", nativeName: "Русский", dir: "ltr", flagTitle: "Россия" },
  { code: "de", name: "Almanca", nativeName: "Deutsch", dir: "ltr", flagTitle: "Deutschland" },
  { code: "fa", name: "Farsça", nativeName: "فارسی", dir: "rtl", flagTitle: "ایران" },
];

export const FlagIcon = ({ code, className = "h-4 w-5 rounded-xs object-cover shadow-xs inline-block" }: { code: Language; className?: string }) => {
  switch (code) {
    case "tr":
      return (
        <svg viewBox="0 0 1200 800" className={className} aria-label="Türkçe" xmlns="http://www.w3.org/2000/svg">
          <rect width="1200" height="800" fill="#E30A17" />
          <circle cx="425" cy="400" r="200" fill="#FFFFFF" />
          <circle cx="475" cy="400" r="160" fill="#E30A17" />
          <polygon
            fill="#FFFFFF"
            points="583.33,400 706.42,439.99 630.34,335.32 630.34,464.68 706.42,360.01"
          />
        </svg>
      );
    case "en":
      return (
        <svg viewBox="0 0 60 30" className={className} aria-label="English" xmlns="http://www.w3.org/2000/svg">
          <clipPath id="s">
            <path d="M0,0 v30 h60 v-30 z" />
          </clipPath>
          <clipPath id="t">
            <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
          </clipPath>
          <g clipPath="url(#s)">
            <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
            <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
            <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#t)" stroke="#C8102E" strokeWidth="4" />
            <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
            <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
          </g>
        </svg>
      );
    case "ar":
      return (
        <svg viewBox="0 0 9 6" className={className} aria-label="العربية" xmlns="http://www.w3.org/2000/svg">
          <rect width="9" height="6" fill="#006C35" />
          <rect x="1.8" y="2.2" width="5.4" height="0.7" rx="0.35" fill="#FFFFFF" />
          <rect x="2.4" y="3.5" width="4.2" height="0.45" rx="0.2" fill="#FFFFFF" />
        </svg>
      );
    case "de":
      return (
        <svg viewBox="0 0 5 3" className={className} aria-label="Deutsch" xmlns="http://www.w3.org/2000/svg">
          <rect id="black_stripe" width="5" height="1" y="0" fill="#000000" />
          <rect id="red_stripe" width="5" height="1" y="1" fill="#DD0000" />
          <rect id="gold_stripe" width="5" height="1" y="2" fill="#FFCE00" />
        </svg>
      );
    case "ru":
      return (
        <svg viewBox="0 0 9 6" className={className} aria-label="Русский" xmlns="http://www.w3.org/2000/svg">
          <rect width="9" height="6" fill="#fff" />
          <rect width="9" height="4" y="2" fill="#0039A6" />
          <rect width="9" height="2" y="4" fill="#D52B1E" />
        </svg>
      );
    case "fa":
      return (
        <svg viewBox="0 0 7 4" className={className} aria-label="فارسی" xmlns="http://www.w3.org/2000/svg">
          <rect width="7" height="4" fill="#fff" />
          <rect width="7" height="1.333" y="0" fill="#239F40" />
          <rect width="7" height="1.333" y="2.667" fill="#DA0000" />
          <circle cx="3.5" cy="2" r="0.45" fill="#DA0000" />
        </svg>
      );
    default:
      return null;
  }
};

export const translations = {
  tr: {
    // Nav
    "nav.profiller": "Profillerimiz",
    "nav.pencereTalebi": "Pencere Talebi",
    "nav.renkPaleti": "Renk Paleti",
    "nav.uretim": "Üretim & Tesisler",
    "nav.kataloglar": "E-Katalog",
    "nav.hesaplama": "Ağırlık Hesaplama",
    "nav.sertifikalar": "Sertifikalar",
    "nav.haberler": "Haberler",
    "nav.iletisim": "İletişim",
    "nav.teklifAl": "Teklif Al",
    "nav.selectLanguage": "Dil Seçiniz",

    // Header top
    "header.address": "Hürriyet Mah., Dr. Cemil Bengü Cd. No:62, 34403 Kağıthane / İstanbul",
    "header.phone": "(0212) 224 25 70",

    // Footer
    "footer.desc": "Yapıdan otomotive, solar enerjiden raylı sistemlere kadar geniş stok kapasitesi ve zamanında teslimatla alüminyum profil tedariki.",
    "footer.corporate": "Kurumsal",
    "footer.contact": "İletişim",
    "footer.rights": "Hilal Alüminyum. Tüm hakları saklıdır.",

    // Hero
    "hero.badge": "1986'dan Günümüze Güvenilir Çözüm Ortağı",
    "hero.title1": "Endüstri ve Mimaride",
    "hero.title2": "Alüminyum Profil Çözümleri",
    "hero.subtitle": "Yıllık 25.000 ton ekstrüzyon kapasitesi, 9.000+ profil çeşidi ve 5 kıtada 59 ülkeye ihracat ile projelerinize yüksek kalite ve hassasiyet katıyoruz.",
    "hero.getQuote": "Teklif Al",
    "hero.browseCatalogs": "E-Katalogları İncele",
    "hero.callNow": "Hemen Arayın",

    // Quick Cards
    "quick.catalogs": "E-Katalog",
    "quick.catalogsSub": "Mimari ve endüstriyel seriler",
    "quick.calc": "Ağırlık Hesaplama",
    "quick.calcSub": "Alüminyum & Çinko hesaplayıcı",
    "quick.certs": "Sertifikalar",
    "quick.certsSub": "ISO 9001, CE, QUALICOAT",
    "quick.quote": "Online Teklif",
    "quick.quoteSub": "Teknik çiziminizi gönderin",

    // Stats Banner (User Image 3)
    "stats.certs": "Sertifikalar",
    "stats.certsSub": "500'den fazla sertifika kazandık.",
    "stats.projects": "Aşkın Proje",
    "stats.projectsSub": "1000'den fazla projeyi başarıyla yaptık.",
    "stats.team": "Uzman Ekibimiz",
    "stats.teamSub": "600'den fazla uzman çalışanımız var.",
    "stats.clients": "Dünya Çapında Müşteriler",
    "stats.clientsSub": "5000'den fazla müşteriye hizmet veriyoruz.",

    // Manufacture Banner (User Image 2)
    "mfg.title": "MANUFACTURE",
    "mfg.subtitle": "Türkiye'nin öncü mimari ve endüstriyel alüminyum sistemleri üreticisi",
    "mfg.profiles": "9000 +",
    "mfg.profilesLabel": "Profile Types",
    "mfg.profilesSub": "Standart ve projeye özel kalıp",
    "mfg.employees": "250 +",
    "mfg.employeesLabel": "Employees",
    "mfg.employeesSub": "Kadın & erkek uzman kadro",
    "mfg.countries": "59 countries in 5 continents",
    "mfg.countriesLabel": "5 Kıtada 59 Ülke",
    "mfg.countriesSub": "Avrupa, Amerika, Asya ve Afrika'ya ihracat",

    // How We Do (Extrusion)
    "how.title": "HOW WE DO",
    "how.machinery": "Only top-class extrusion machinery",
    "how.desc": "Edirne OSB tesislerimizde son teknoloji ekstrüzyon presleri ile çalışıyor; küresel makine üreticileriyle iş birliği yaparak üretim sürecimizin her aşamasında mutlak kalite, hassasiyet ve verimlilik sağlıyoruz.",
    "how.force": "Extrusion force",

    // We Offer
    "offer.title": "WE OFFER",
    "offer.sub": "Ekstrüzyon Çözümleri",
    "offer.desc": "Yüksek rekabetçi küresel pazarda maliyet ile değer arasındaki ideal dengeyi koruyor; zorlu müşteri taleplerine yenilikçi çözümler sunuyoruz. İleri yüzey işlemleri ve CNC mekanik işleme ile yüksek katma değerli çözümler üretiyoruz.",
    "offer.alloys": "6000 Serisi Alüminyum Alaşımları — Alüminyum + Magnezyum + Silisyum",
    "offer.machining": "Mechanical processing (machining)",
    "offer.surface": "Surface treatment",
    "offer.anodizing": "Eloksal (Anodizing)",
    "offer.powder": "Elektrostatik Toz Boya (Powder Coating)",

    // Checkerboard Facilities (User Image 1)
    "fac.badge": "Entegre Tesisler",
    "fac.title": "Uluslararası Standartlarda Üretim Tesislerimiz",
    "fac.subtitle": "Edirne OSB'de 110.000 m² toplam alan üzerinde (30.000 m² kapalı) ekstrüzyondan boyaya kadar entegre modern üretim.",
    "fac.readMore": "Detaylı Bilgi",

    "fac.extTitle": "Extrusion (Ekstrüzyon Pres Hatları)",
    "fac.extDesc": "Hilal Alüminyum, modern pres hatlarıyla yıllık 25.000 ton alüminyum profil üretim kapasitesine sahiptir. 5\", 6\", 7\" ve 8\" kütük çaplarında hassas toleranslarla mimari ve endüstriyel profiller üretilmektedir.",

    "fac.cncTitle": "Mechanical Processing & CNC (Mekanik İşlem)",
    "fac.cncDesc": "Son teknoloji CNC profil işleme merkezleri, çift kafa hassas açılı kesim makineleri, delme, freze, diş açma ve ısıl bariyer (thermal break) montaj hatlarımız ile katma değerli nihai parça üretimi gerçekleştirilmektedir.",

    "fac.anoTitle": "Anodizing (Eloksal Yüzey İşlem)",
    "fac.anoDesc": "Yıllık 16.500 ton kapasiteli tam otomatik Qualanod sertifikalı eloksal tesisimizde mat, parlak, kimyasal parlatma ve elektro-renklendirme işlemleriyle mükemmel yüzey dayanımı ve estetik sağlanır.",

    "fac.powTitle": "Powder Coating (Elektrostatik Toz Boya)",
    "fac.powDesc": "Dikey ve yatay hatlarımız, Qualicoat ve Seaside standartlarında yıllık 18.000 ton elektrostatik toz boya kapasitesine sahiptir. 11.500 mm uzunluğa kadar tüm RAL renkleri ve özel efektler uygulanır.",

    // Values (Why Hilal)
    "val.badge": "Neden Hilal Alüminyum?",
    "val.title": "1986'dan Beri Güven, Kalite ve Zamanında Teslimat",
    "val.v1t": "Kaliteli Ürün Prensibi",
    "val.v1d": "Tüm süreçlerde ISO 9001, CE, QUALANOD ve QUALICOAT standartlarına tam uyum.",
    "val.v2t": "Geniş Ürün Yelpazesi",
    "val.v2d": "9.000'den fazla standart, mimari ve projeye özel kalıp seçeneği.",
    "val.v3t": "Müşteri Memnuniyeti",
    "val.v3d": "1986'dan bu yana satış öncesi mühendislik ve satış sonrası güçlü teknik destek.",
    "val.v4t": "Zamanında Teslimat",
    "val.v4d": "Geniş stok kapasitesi ve entegre lojistik ağı ile aksamayan tedarik zinciri.",
    "val.v5t": "Ücretsiz Danışmanlık",
    "val.v5d": "Teknik çizim, kalıp tasarımı, alaşım ve yüzey işlemi danışmanlığı.",
    "val.v6t": "Geniş Stok Kapasitesi",
    "val.v6d": "Kağıthane 9 katlı merkez binamız ve Edirne OSB fabrikamızdaki zengin profil stoku.",

    // Sectors
    "sec.badge": "Sektörel Çözümler",
    "sec.title": "Farklı Endüstrilere Özel Alüminyum Profiller",
    "sec.subtitle": "Mimari sistemlerden solar enerjiye, otomotivden mobilyaya kadar geniş sektör deneyimi.",
    "sec.explore": "Sektör Detayları",

    // CTA
    "cta.title": "Projeniz İçin Doğru Alüminyum Profil Çözümü",
    "cta.subtitle": "1986'dan günümüze uzman mühendis kadromuz, 25.000 ton yıllık kapasitemiz ve entegre üretim gücümüzle projelerinize değer katıyoruz.",
    "cta.quote": "Hemen Teklif Alın",
    "cta.contact": "İletişime Geçin",
  },

  en: {
    // Nav
    "nav.profiller": "Our Profiles",
    "nav.pencereTalebi": "Window Request",
    "nav.renkPaleti": "Color Palette",
    "nav.uretim": "Production",
    "nav.kataloglar": "E-Catalog",
    "nav.hesaplama": "Weight Calculator",
    "nav.sertifikalar": "Certificates",
    "nav.haberler": "News",
    "nav.iletisim": "Contact",
    "nav.teklifAl": "Get a Quote",
    "nav.selectLanguage": "Select Language",

    // Header top
    "header.address": "Hürriyet Mah., Dr. Cemil Bengu St. No:62, 34403 Kagithane / Istanbul",
    "header.phone": "+90 (212) 224 25 70",

    // Footer
    "footer.desc": "Aluminium profile supply with extensive stock capacity and on-time delivery across architecture, automotive, solar energy, and rail systems.",
    "footer.corporate": "Corporate",
    "footer.contact": "Contact",
    "footer.rights": "Hilal Aluminium. All rights reserved.",

    // Hero
    "hero.badge": "Trusted Solution Partner Since 1986",
    "hero.title1": "In Industry & Architecture",
    "hero.title2": "Aluminium Profile Solutions",
    "hero.subtitle": "With an annual extrusion capacity of 25,000 tons, 9,000+ profile dies, and exports to 59 countries across 5 continents, we bring high precision and quality to your projects.",
    "hero.getQuote": "Get a Quote",
    "hero.browseCatalogs": "Browse E-Catalogs",
    "hero.callNow": "Call Us Now",

    // Quick Cards
    "quick.catalogs": "E-Catalog",
    "quick.catalogsSub": "Architectural & industrial series",
    "quick.calc": "Weight Calculator",
    "quick.calcSub": "Aluminium & Zinc calculator",
    "quick.certs": "Certificates",
    "quick.certsSub": "ISO 9001, CE, QUALICOAT",
    "quick.quote": "Online Quote",
    "quick.quoteSub": "Send your technical drawings",

    // Stats Banner (User Image 3)
    "stats.certs": "Certificates",
    "stats.certsSub": "Acquired over 500 international certifications.",
    "stats.projects": "Completed Projects",
    "stats.projectsSub": "Successfully completed over 1,000 major projects.",
    "stats.team": "Expert Team",
    "stats.teamSub": "Over 600 specialized and experienced employees.",
    "stats.clients": "Worldwide Clients",
    "stats.clientsSub": "Serving over 5,000 global and regional clients.",

    // Manufacture Banner (User Image 2)
    "mfg.title": "MANUFACTURE",
    "mfg.subtitle": "Turkey's leading manufacturer of architectural & industrial aluminium systems",
    "mfg.profiles": "9000 +",
    "mfg.profilesLabel": "Profile Types",
    "mfg.profilesSub": "Standard & custom project die options",
    "mfg.employees": "250 +",
    "mfg.employeesLabel": "Employees",
    "mfg.employeesSub": "Female & male specialized team",
    "mfg.countries": "59 countries in 5 continents",
    "mfg.countriesLabel": "59 Countries in 5 Continents",
    "mfg.countriesSub": "Exports to Europe, America, Asia & Africa",

    // How We Do (Extrusion)
    "how.title": "HOW WE DO",
    "how.machinery": "Only top-class extrusion machinery",
    "how.desc": "We operate state-of-the-art extrusion press lines at our Edirne facility, partnering with top machinery suppliers globally to ensure utmost precision, high efficiency, and uncompromising quality at every production phase.",
    "how.force": "Extrusion force",

    // We Offer
    "offer.title": "WE OFFER",
    "offer.sub": "Extrusion Solutions",
    "offer.desc": "In a competitive global market, we balance value and cost, delivering innovative solutions to demanding client specifications through surface treatments and precision CNC machining.",
    "offer.alloys": "6000 Series Aluminium Alloys — Aluminium + Magnesium + Silicon",
    "offer.machining": "Mechanical processing (machining)",
    "offer.surface": "Surface treatment",
    "offer.anodizing": "Anodizing",
    "offer.powder": "Electrostatic Powder Coating",

    // Checkerboard Facilities (User Image 1)
    "fac.badge": "Integrated Facilities",
    "fac.title": "Our World-Class Production Facilities",
    "fac.subtitle": "Over 110,000 m² total site (30,000 m² enclosed) in Edirne Industrial Zone, providing integrated modern manufacturing from extrusion to coating.",
    "fac.readMore": "Read More",

    "fac.extTitle": "Extrusion Press Lines",
    "fac.extDesc": "Hilal Aluminium holds an annual production capacity of 25,000 tons. Equipped with 5\", 6\", 7\", and 8\" billet presses, delivering architectural and industrial profiles with micron precision.",

    "fac.cncTitle": "Mechanical Processing & CNC",
    "fac.cncDesc": "Equipped with state-of-the-art CNC profile machining centers, double-head precision compound saws, punching, milling, threading, and thermal break assembly lines.",

    "fac.anoTitle": "Anodizing Facility",
    "fac.anoDesc": "Fully automated Qualanod-certified anodizing facility with 16,500 tons annual surface treatment capacity, offering matte, satin, bright chemical polish, and electro-coloring.",

    "fac.powTitle": "Powder Coating",
    "fac.powDesc": "Our vertical and horizontal coating lines boast 18,000 tons annual capacity under Qualicoat and Seaside standards, accommodating lengths up to 11,500 mm in all RAL colors.",

    // Values (Why Hilal)
    "val.badge": "Why Hilal Aluminium?",
    "val.title": "Trust, Quality & On-Time Delivery Since 1986",
    "val.v1t": "Uncompromising Quality",
    "val.v1d": "Complete adherence to ISO 9001, CE, QUALANOD, and QUALICOAT standards.",
    "val.v2t": "Broad Product Range",
    "val.v2d": "Over 9,000 standard, architectural, and custom-engineered profile dies.",
    "val.v3t": "Customer Satisfaction",
    "val.v3d": "Pre-sales engineering support and robust after-sales technical service since 1986.",
    "val.v4t": "On-Time Delivery",
    "val.v4d": "Seamless supply chain powered by expansive warehouse stocks and integrated logistics.",
    "val.v5t": "Technical Consultancy",
    "val.v5d": "Free expert guidance on CAD drawings, die design, alloy selection, and finishes.",
    "val.v6t": "Large Stock Capacity",
    "val.v6d": "Extensive stock ready for dispatch at our 9-story Kagithane HQ and Edirne plant.",

    // Sectors
    "sec.badge": "Industry Solutions",
    "sec.title": "Custom Aluminium Profiles for Every Sector",
    "sec.subtitle": "Extensive expertise in architectural facades, solar structures, automotive, and interior systems.",
    "sec.explore": "Explore Sector",

    // CTA
    "cta.title": "The Right Aluminium Solution For Your Next Project",
    "cta.subtitle": "Partner with us since 1986 — combining engineering expertise, 25,000 tons annual capacity, and integrated production strength.",
    "cta.quote": "Request a Quote Now",
    "cta.contact": "Contact Our Team",
  },

  de: {
    // Nav
    "nav.profiller": "Unsere Profile",
    "nav.pencereTalebi": "Fenster-Anfrage",
    "nav.renkPaleti": "Farbpalette",
    "nav.uretim": "Produktion",
    "nav.kataloglar": "E-Katalog",
    "nav.hesaplama": "Gewichtsrechner",
    "nav.sertifikalar": "Zertifikate",
    "nav.haberler": "Neuigkeiten",
    "nav.iletisim": "Kontakt",
    "nav.teklifAl": "Angebot anfordern",
    "nav.selectLanguage": "Sprache wählen",

    // Header top
    "header.address": "Hürriyet Mah., Dr. Cemil Bengü Str. Nr. 62, 34403 Kağıthane / Istanbul",
    "header.phone": "+90 (212) 224 25 70",

    // Footer
    "footer.desc": "Lieferung von Aluminiumprofilen mit hoher Lagerkapazität und pünktlicher Lieferung für Bauwesen, Automobil, Solarenergie und Schienenverkehr.",
    "footer.corporate": "Unternehmen",
    "footer.contact": "Kontakt",
    "footer.rights": "Hilal Aluminium. Alle Rechte vorbehalten.",

    // Hero
    "hero.badge": "Zuverlässiger Lösungspartner seit 1986",
    "hero.title1": "In Industrie & Architektur",
    "hero.title2": "Aluminiumprofil-Lösungen",
    "hero.subtitle": "Mit einer jährlichen Strangpresskapazität von 25.000 Tonnen, über 9.000 Profiltypen und Exporten in 59 Länder auf 5 Kontinenten bieten wir Spitzenqualität für Ihre Projekte.",
    "hero.getQuote": "Angebot anfordern",
    "hero.browseCatalogs": "E-Kataloge ansehen",
    "hero.callNow": "Jetzt anrufen",

    // Quick Cards
    "quick.catalogs": "E-Katalog",
    "quick.catalogsSub": "Architektur- & Industrieserien",
    "quick.calc": "Gewichtsrechner",
    "quick.calcSub": "Aluminium & Zink Rechner",
    "quick.certs": "Zertifikate",
    "quick.certsSub": "ISO 9001, CE, QUALICOAT",
    "quick.quote": "Online-Angebot",
    "quick.quoteSub": "Technische Zeichnungen senden",

    // Stats Banner (User Image 3)
    "stats.certs": "Zertifikate",
    "stats.certsSub": "Über 500 internationale Zertifizierungen erworben.",
    "stats.projects": "Erfolgreiche Projekte",
    "stats.projectsSub": "Über 1.000 Großprojekte erfolgreich realisiert.",
    "stats.team": "Expertenteam",
    "stats.teamSub": "Mehr als 600 qualifizierte Mitarbeiter im Einsatz.",
    "stats.clients": "Kunden Weltweit",
    "stats.clientsSub": "Wir beliefern mehr als 5.000 Kunden weltweit.",

    // Manufacture Banner (User Image 2)
    "mfg.title": "MANUFACTURE",
    "mfg.subtitle": "Türkeis führender Hersteller architektonischer & industrieller Aluminiumsysteme",
    "mfg.profiles": "9000 +",
    "mfg.profilesLabel": "Profile Types",
    "mfg.profilesSub": "Standard- und kundenindividuelle Matrizen",
    "mfg.employees": "250 +",
    "mfg.employeesLabel": "Employees",
    "mfg.employeesSub": "Frauen & Männer im Fachteam",
    "mfg.countries": "59 countries in 5 continents",
    "mfg.countriesLabel": "59 Länder auf 5 Kontinenten",
    "mfg.countriesSub": "Exporte nach Europa, Amerika, Asien & Afrika",

    // How We Do (Extrusion)
    "how.title": "HOW WE DO",
    "how.machinery": "Only top-class extrusion machinery",
    "how.desc": "In unserem Werk in Edirne betreiben wir modernste Strangpresslinien und arbeiten weltweit mit führenden Maschinenherstellern zusammen, um höchste Präzision und Effizienz zu gewährleisten.",
    "how.force": "Extrusion force",

    // We Offer
    "offer.title": "WE OFFER",
    "offer.sub": "Strangpresslösungen",
    "offer.desc": "In einem anspruchsvollen Markt bieten wir die ideale Balance aus Wirtschaftlichkeit und Spitzenqualität. Mit CNC-Bearbeitung und moderner Oberflächenveredelung schaffen wir nachhaltigen Mehrwert.",
    "offer.alloys": "6000er Aluminiumlegierungen — Aluminium + Magnesium + Silizium",
    "offer.machining": "Mechanical processing (machining)",
    "offer.surface": "Surface treatment",
    "offer.anodizing": "Eloxieren (Anodizing)",
    "offer.powder": "Pulverbeschichtung (Powder Coating)",

    // Checkerboard Facilities (User Image 1)
    "fac.badge": "Integrierte Werke",
    "fac.title": "Unsere modernen Produktionsstätten",
    "fac.subtitle": "110.000 m² Gesamtfläche (30.000 m² überdacht) in Edirne OSB mit lückenloser Produktion vom Strangpressen bis zur Beschichtung.",
    "fac.readMore": "Mehr erfahren",

    "fac.extTitle": "Strangpresslinien (Extrusion)",
    "fac.extDesc": "Hilal Aluminium verfügt über eine jährliche Produktionskapazität von 25.000 Tonnen mit 5\", 6\", 7\" und 8\" Bolzendurchmessern für hochpräzise Industrie- und Architekturprofile.",

    "fac.cncTitle": "Mechanische Bearbeitung & CNC",
    "fac.cncDesc": "Moderne CNC-Profilbearbeitungszentren, Präzisions-Doppelgehrungssägen, Fräsen, Stanzen, Gewindeschneiden sowie Isoliersteg-Montagelinien für einbaufertige Bauteile.",

    "fac.anoTitle": "Eloxalanlage (Anodizing)",
    "fac.anoDesc": "Vollautomatische Qualanod-zertifizierte Eloxalanlage mit 16.500 Tonnen Jahreskapazität für matte, glänzende, chemisch polierte und farbige Oberflächen.",

    "fac.powTitle": "Pulverbeschichtung (Powder Coating)",
    "fac.powDesc": "Vertikale und horizontale Pulverbeschichtungslinien mit 18.000 Tonnen Kapazität nach Qualicoat- und Seaside-Standards für Profillängen bis zu 11.500 mm in allen RAL-Farben.",

    // Values (Why Hilal)
    "val.badge": "Warum Hilal Aluminium?",
    "val.title": "Vertrauen, Qualität & Pünktlichkeit seit 1986",
    "val.v1t": "Höchste Produktqualität",
    "val.v1d": "Volle Einhaltung von ISO 9001, CE, QUALANOD und QUALICOAT Standards.",
    "val.v2t": "Breites Produktsortiment",
    "val.v2d": "Über 9.000 Werkzeuge für Standard-, Architektur- und Spezialprofile.",
    "val.v3t": "Kundenzufriedenheit",
    "val.v3d": "Ingenieurtechnische Beratung und verlässlicher technischer Kundendienst seit 1986.",
    "val.v4t": "Pünktliche Lieferung",
    "val.v4d": "Zuverlässige Lieferkette dank umfangreicher Lagerbestände und eigener Logistik.",
    "val.v5t": "Kostenlose Beratung",
    "val.v5d": "Fachkundige Unterstützung bei Zeichnungen, Werkzeugbau, Legierungen und Veredelung.",
    "val.v6t": "Große Lagerkapazität",
    "val.v6d": "Sofort verfügbare Profile in unserem 9-stöckigen Hauptsitz Kağıthane und Werk Edirne.",

    // Sectors
    "sec.badge": "Branchenlösungen",
    "sec.title": "Maßgeschneiderte Aluminiumprofile für jede Industrie",
    "sec.subtitle": "Langjährige Erfahrung in Fassadentechnik, Solarmontagesystemen, Fahrzeugbau und Innenausbau.",
    "sec.explore": "Branche ansehen",

    // CTA
    "cta.title": "Die richtige Aluminiumlösung für Ihr Projekt",
    "cta.subtitle": "Seit 1986 Ihr kompetenter Partner mit 25.000 Tonnen Jahreskapazität und moderner Fertigungskraft.",
    "cta.quote": "Jetzt Angebot anfordern",
    "cta.contact": "Kontakt aufnehmen",
  },

  ru: {
    // Nav
    "nav.profiller": "Наши профили",
    "nav.pencereTalebi": "Запрос окон",
    "nav.renkPaleti": "Палитра цветов",
    "nav.uretim": "Производство",
    "nav.kataloglar": "Э-Каталог",
    "nav.hesaplama": "Калькулятор веса",
    "nav.sertifikalar": "Сертификаты",
    "nav.haberler": "Новости",
    "nav.iletisim": "Контакты",
    "nav.teklifAl": "Запросить цену",
    "nav.selectLanguage": "Выберите язык",

    // Header top
    "header.address": "р-н Хюрриет, ул. Д-ра Джемиля Бенгю, 62, 34403 Кягытхане / Стамбул",
    "header.phone": "+90 (212) 224 25 70",

    // Footer
    "footer.desc": "Поставка алюминиевых профилей с широким складским запасом и своевременной доставкой для строительства, автопрома, солнечной энергетики и ЖД транспорта.",
    "footer.corporate": "О компании",
    "footer.contact": "Контакты",
    "footer.rights": "Hilal Aluminium. Все права защищены.",

    // Hero
    "hero.badge": "Надежный партнер с 1986 года",
    "hero.title1": "В промышленности и архитектуре",
    "hero.title2": "Решения из алюминиевого профиля",
    "hero.subtitle": "Годовая мощность экструзии 25 000 тонн, более 9 000 видов профилей и экспорт в 59 стран на 5 континентах — высокое качество и точность для ваших проектов.",
    "hero.getQuote": "Запросить цену",
    "hero.browseCatalogs": "Смотреть каталоги",
    "hero.callNow": "Позвонить сейчас",

    // Quick Cards
    "quick.catalogs": "Э-Каталог",
    "quick.catalogsSub": "Архитектурные и промышленные серии",
    "quick.calc": "Калькулятор веса",
    "quick.calcSub": "Расчет алюминия и цинка",
    "quick.certs": "Сертификаты",
    "quick.certsSub": "ISO 9001, CE, QUALICOAT",
    "quick.quote": "Онлайн-запрос",
    "quick.quoteSub": "Отправьте ваши чертежи",

    // Stats Banner (User Image 3)
    "stats.certs": "Сертификаты",
    "stats.certsSub": "Получено более 500 международных сертификатов.",
    "stats.projects": "Завершенных проектов",
    "stats.projectsSub": "Успешно реализовано свыше 1 000 крупных проектов.",
    "stats.team": "Наша команда",
    "stats.teamSub": "Более 600 высококвалифицированных специалистов.",
    "stats.clients": "Клиенты по всему миру",
    "stats.clientsSub": "Обслуживаем более 5 000 клиентов по всему миру.",

    // Manufacture Banner (User Image 2)
    "mfg.title": "MANUFACTURE",
    "mfg.subtitle": "Ведущий производитель архитектурных и промышленных алюминиевых систем в Турции",
    "mfg.profiles": "9000 +",
    "mfg.profilesLabel": "Profile Types",
    "mfg.profilesSub": "Стандартные и индивидуальные матрицы",
    "mfg.employees": "250 +",
    "mfg.employeesLabel": "Employees",
    "mfg.employeesSub": "Женщины и мужчины в дружной команде",
    "mfg.countries": "59 countries in 5 continents",
    "mfg.countriesLabel": "59 стран на 5 континентах",
    "mfg.countriesSub": "Экспорт в страны Европы, Америки, Азии и Африки",

    // How We Do (Extrusion)
    "how.title": "HOW WE DO",
    "how.machinery": "Only top-class extrusion machinery",
    "how.desc": "На заводе в Эдирне работают передовые экструзионные прессы от ведущих мировых производителей, что обеспечивает абсолютное качество, точность и стабильность на всех этапах производства.",
    "how.force": "Extrusion force",

    // We Offer
    "offer.title": "WE OFFER",
    "offer.sub": "Решения экструзии",
    "offer.desc": "В условиях жесткой глобальной конкуренции мы сохраняем идеальный баланс цены и качества, предлагая передовые решения с механической обработкой на станках с ЧПУ и премиальным покрытием.",
    "offer.alloys": "Сплавы алюминия серии 6000 — Алюминий + Магний + Кремний",
    "offer.machining": "Mechanical processing (machining)",
    "offer.surface": "Surface treatment",
    "offer.anodizing": "Анодирование (Anodizing)",
    "offer.powder": "Порошковая окраска (Powder Coating)",

    // Checkerboard Facilities (User Image 1)
    "fac.badge": "Интегрированные заводы",
    "fac.title": "Наши производственные мощности мирового уровня",
    "fac.subtitle": "Общая площадь 110 000 м² (30 000 м² крытых площадей) в промышленной зоне Эдирне: полный цикл от экструзии до покраски.",
    "fac.readMore": "Подробнее",

    "fac.extTitle": "Линии прессования (Экструзия)",
    "fac.extDesc": "Hilal Aluminium обладает годовой производственной мощностью 25 000 тонн с диаметрами слитков 5\", 6\", 7\" и 8\" для выпуска высокоточных архитектурных и промышленных профилей.",

    "fac.cncTitle": "Механическая обработка и ЧПУ",
    "fac.cncDesc": "Современные обрабатывающие центры с ЧПУ, двухголовочные высокоточные пилы, сверление, фрезерование, нарезание резьбы и линии закатки термомоста.",

    "fac.anoTitle": "Цех анодирования (Anodizing)",
    "fac.anoDesc": "Полностью автоматизированный цех с сертификатом Qualanod мощностью 16 500 тонн в год: матовое, сатиновое, глянцевое электрохимическое полирование и электроокрашивание.",

    "fac.powTitle": "Порошковая покраска (Powder Coating)",
    "fac.powDesc": "Вертикальные и горизонтальные линии с сертификатами Qualicoat и Seaside мощностью 18 000 тонн в год: окраска профилей длиной до 11 500 мм во все цвета палитры RAL.",

    // Values (Why Hilal)
    "val.badge": "Почему Hilal Aluminium?",
    "val.title": "Доверие, качество и пунктуальность с 1986 года",
    "val.v1t": "Безупречное качество",
    "val.v1d": "Полное соответствие стандартам ISO 9001, CE, QUALANOD и QUALICOAT.",
    "val.v2t": "Широкий ассортимент",
    "val.v2d": "Более 9 000 видов стандартных, архитектурных и проектных профилей.",
    "val.v3t": "Удовлетворенность клиентов",
    "val.v3d": "Инженерная поддержка на этапе проектирования и оперативное сервисное обслуживание.",
    "val.v4t": "Своевременная поставка",
    "val.v4d": "Надежная цепочка поставок благодаря богатому складу и собственной логистике.",
    "val.v5t": "Бесплатная консультация",
    "val.v5d": "Экспертные рекомендации по чертежам, матрицам, сплавам и покрытиям.",
    "val.v6t": "Большой складской запас",
    "val.v6d": "Постоянное наличие профилей в 9-этажном центре в Стамбуле и на заводе в Эдирне.",

    // Sectors
    "sec.badge": "Отраслевые решения",
    "sec.title": "Алюминиевые профили для ключевых отраслей промышленности",
    "sec.subtitle": "Многолетний опыт в фасадных системах, солнечной энергетике, автомобилестроении и мебели.",
    "sec.explore": "Подробнее об отрасли",

    // CTA
    "cta.title": "Надежное решение из алюминиевого профиля для вашего проекта",
    "cta.subtitle": "С 1986 года мы рядом: опытная инженерная команда, мощность 25 000 тонн и современное производство.",
    "cta.quote": "Запросить расчет стоимости",
    "cta.contact": "Связаться с нами",
  },

  fa: {
    // Nav
    "nav.profiller": "پروفیل‌های ما",
    "nav.pencereTalebi": "سفارش پنجره",
    "nav.renkPaleti": "پالت رنگ",
    "nav.uretim": "تولید و کارخانه",
    "nav.kataloglar": "کاتالوگ دیجیتال",
    "nav.hesaplama": "محاسبه وزن",
    "nav.sertifikalar": "گواهینامه‌ها",
    "nav.haberler": "اخبار",
    "nav.iletisim": "تماس با ما",
    "nav.teklifAl": "درخواست پیش‌فاکتور",
    "nav.selectLanguage": "انتخاب زبان",

    // Header top
    "header.address": "استانبول، کائیت‌خانه، خیابان دکتر جمیل بنگو، پلاک ۶۲",
    "header.phone": "+90 (212) 224 25 70",

    // Footer
    "footer.desc": "تامین انواع پروفیل‌های آلومینیومی با ظرفیت انبار گسترده و تحویل به‌موقع در حوزه‌های ساختمانی، خودرو، انرژی خورشیدی و سیستم‌های ریلی.",
    "footer.corporate": "درباره شرکت",
    "footer.contact": "اطلاعات تماس",
    "footer.rights": "هلال آلومینیوم. تمامی حقوق محفوظ است.",

    // Hero
    "hero.badge": "شریک تجاری قابل اعتماد شما از سال ۱۹۸۶",
    "hero.title1": "در صنعت و معماری",
    "hero.title2": "راهکارهای تخصصی پروفیل آلومینیوم",
    "hero.subtitle": "با ظرفیت تولید سالانه ۲۵,۰۰۰ تن اکستروژن، بیش از ۹,۰۰۰ قالب پروفیل و صادرات به ۵۹ کشور در ۵ قاره جهان، کیفیت و دقت بالا را به پروژه‌های شما هدیه می‌دهیم.",
    "hero.getQuote": "دریافت پیش‌فاکتور",
    "hero.browseCatalogs": "مشاهده کاتالوگ‌ها",
    "hero.callNow": "تماس مستقیم",

    // Quick Cards
    "quick.catalogs": "کاتالوگ دیجیتال",
    "quick.catalogsSub": "سری‌های ساختمانی و صنعتی",
    "quick.calc": "محاسبه وزن",
    "quick.calcSub": "محاسبه‌گر وزن آلومینیوم و روی",
    "quick.certs": "گواهینامه‌ها",
    "quick.certsSub": "دارای ISO 9001, CE, QUALICOAT",
    "quick.quote": "استعلام آنلاین",
    "quick.quoteSub": "ارسال نقشه و فایل فنی",

    // Stats Banner (User Image 3)
    "stats.certs": "گواهینامه‌ها",
    "stats.certsSub": "کسب بیش از ۵۰۰ گواهینامه معتبر بین‌المللی.",
    "stats.projects": "پروژه موفق",
    "stats.projectsSub": "اجرای موفقیت‌آمیز بیش از ۱۰۰۰ پروژه عظیم.",
    "stats.team": "تیم متخصص",
    "stats.teamSub": "بیش از ۶۰۰ نیروی کاردان و با تجربه.",
    "stats.clients": "مشتریان جهانی",
    "stats.clientsSub": "ارائه خدمات به بیش از ۵۰۰۰ مشتری در سراسر جهان.",

    // Manufacture Banner (User Image 2)
    "mfg.title": "MANUFACTURE",
    "mfg.subtitle": "پیشرو در تولید سیستم‌های آلومینیومی ساختمانی و صنعتی در ترکیه",
    "mfg.profiles": "+ ۹۰۰۰",
    "mfg.profilesLabel": "Profile Types",
    "mfg.profilesSub": "انواع قالب‌های استاندارد و سفارشی",
    "mfg.employees": "+ ۲۵۰",
    "mfg.employeesLabel": "Employees",
    "mfg.employeesSub": "کادر متخصص شامل بانوان و آقایان",
    "mfg.countries": "59 countries in 5 continents",
    "mfg.countriesLabel": "۵۹ کشور در ۵ قاره",
    "mfg.countriesSub": "صادرات به اروپا، آمریکا، آسیا و آفریقا",

    // How We Do (Extrusion)
    "how.title": "HOW WE DO",
    "how.machinery": "Only top-class extrusion machinery",
    "how.desc": "ما در کارخانجات ادرنه با بهره‌گیری از پیشرفته‌ترین خطوط اکستروژن و همکاری با سازندگان برتر ماشین‌آلات جهانی، بالاترین دقت، راندمان و کیفیت را در تمام مراحل تولید محقق می‌سازیم.",
    "how.force": "Extrusion force",

    // We Offer
    "offer.title": "WE OFFER",
    "offer.sub": "راهکارهای اکستروژن",
    "offer.desc": "در بازارهای رقابتی بین‌المللی تعادل ایده‌آلی میان هزینه و ارزش ایجاد کرده و با خدمات ماشین‌کاری CNC و پوشش‌های سطحی پیشرفته، راهکارهای با ارزش افزوده بالا عرضه می‌کنیم.",
    "offer.alloys": "آلیاژهای آلومینیوم سری ۶۰۰۰ — آلومینیوم + منیزیم + سیلیسیم",
    "offer.machining": "Mechanical processing (machining)",
    "offer.surface": "Surface treatment",
    "offer.anodizing": "آنودایزینگ (Anodizing)",
    "offer.powder": "رنگ پودری الکترواستاتیک (Powder Coating)",

    // Checkerboard Facilities (User Image 1)
    "fac.badge": "کارخانجات یکپارچه",
    "fac.title": "مراکز تولیدی پیشرفته با استانداردهای جهانی",
    "fac.subtitle": "در فضایی به وسعت ۱۱۰,۰۰۰ متر مربع (۳۰,۰۰۰ متر مربع فضای مسقف) در شهرک صنعتی ادرنه با فرایند تولید یکپارچه از اکستروژن تا رنگ‌آمیزی.",
    "fac.readMore": "اطلاعات بیشتر",

    "fac.extTitle": "خطوط اکستروژن (Extrusion)",
    "fac.extDesc": "هلال آلومینیوم با ظرفیت تولید سالانه ۲۵,۰۰۰ تن و خطوط پرس با قطر بیلت ۵، ۶، ۷ و ۸ اینچ، انواع پروفیل‌های دقیق ساختمانی و صنعتی را تولید می‌کند.",

    "fac.cncTitle": "ماشین‌کاری مکانیکی و CNC",
    "fac.cncDesc": "مجهز به مدرن‌ترین مراکز ماشین‌کاری CNC پروفیل، اره‌های برش دوبل دقیق، سوراخ‌کاری، قلاویززنی و خطوط مونتاژ ترمال‌بریک.",

    "fac.anoTitle": "کارگاه آنودایزینگ (Anodizing)",
    "fac.anoDesc": "واحد کاملاً تمام‌اتوماتیک دارای گواهی Qualanod با ظرفیت ۱۶,۵۰۰ تن در سال، شامل پولیش شیمیایی مات، براق و خدمات الکتروکالرینگ با دوام بالا.",

    "fac.powTitle": "رنگ پودری الکترواستاتیک (Powder Coating)",
    "fac.powDesc": "خطوط عمودی و افقی با استانداردهای Qualicoat و Seaside با ظرفیت سالانه ۱۸,۰۰۰ تن تا طول ۱۱,۵۰۰ میلی‌متر در تمامی رنگ‌های استاندارد رال (RAL).",

    // Values (Why Hilal)
    "val.badge": "چرا هلال آلومینیوم؟",
    "val.title": "اعتماد، کیفیت برتر و تحویل به‌موقع از سال ۱۹۸۶",
    "val.v1t": "اصل کیفیت بی‌نقص",
    "val.v1d": "انطباق کامل کلیه فرایندها با استانداردهای ISO 9001, CE, QUALANOD و QUALICOAT.",
    "val.v2t": "تنوع گسترده محصولات",
    "val.v2d": "بیش از ۹۰۰۰ قالب متنوع برای پروفیل‌های استاندارد، معماری و اختصاصی.",
    "val.v3t": "رضایت کامل مشتریان",
    "val.v3d": "مشاوره مهندسی پیش از فروش و پشتیبانی فنی مطمئن پس از فروش از سال ۱۹۸۶.",
    "val.v4t": "تحویل سر وقت",
    "val.v4d": "زنجیره تامین پایدار با تکیه بر موجودی گسترده انبارها و ناوگان لجستیک یکپارچه.",
    "val.v5t": "مشاوره فنی رایگان",
    "val.v5d": "مشاوره تخصصی در طراحی نقشه، ساخت قالب، انتخاب آلیاژ مناسب و پوشش نهایی.",
    "val.v6t": "ظرفیت بالای انبار",
    "val.v6d": "موجودی آماده تحویل در ساختمان ۹ طبقه مرکزی کائیت‌خانه و کارخانه ادرنه.",

    // Sectors
    "sec.badge": "راهکارهای صنعتی",
    "sec.title": "پروفیل‌های آلومینیومی متناسب با صنایع گوناگون",
    "sec.subtitle": "تجربه ارزشمند در سیستم‌های نمای ساختمانی، سازه‌های خورشیدی، صنعت خودرو و مبلمان.",
    "sec.explore": "مشاهده بخش صنعتی",

    // CTA
    "cta.title": "راهکار مهندسی دقیق آلومینیوم برای پروژه بعدی شما",
    "cta.subtitle": "از سال ۱۹۸۶ با تیمی مجرب، ظرفیت سالانه ۲۵,۰۰۰ تن و توان تولیدی یکپارچه همراه شما هستیم.",
    "cta.quote": "درخواست فوری پیش‌فاکتور",
    "cta.contact": "تماس با کارشناسان ما",
  },

  ar: {
    // Nav
    "nav.profiller": "بروفيلاتنا",
    "nav.pencereTalebi": "طلب نوافذ",
    "nav.renkPaleti": "لوحة الألوان",
    "nav.uretim": "الإنتاج والمصنع",
    "nav.kataloglar": "الكتالوج الرقمي",
    "nav.hesaplama": "حاسبة الوزن",
    "nav.sertifikalar": "الشهادات",
    "nav.haberler": "الأخبار",
    "nav.iletisim": "اتصل بنا",
    "nav.teklifAl": "اطلب عرض سعر",
    "nav.selectLanguage": "اختر اللغة",

    // Header top
    "header.address": "حي حريت، شارع د. جميل بينغو رقم 62، 34403 كاغيثانة / إسطنبول",
    "header.phone": "+90 (212) 224 25 70",

    // Footer
    "footer.desc": "توريد بروفيلات الألمنيوم بمخزون واسع وتسليم في الموعد المحدد لقطاعات البناء والسيارات والطاقة الشمسية والسكك الحديدية.",
    "footer.corporate": "عن الشركة",
    "footer.contact": "معلومات التواصل",
    "footer.rights": "هلال للألمنيوم. جميع الحقوق محفوظة.",

    // Hero
    "hero.badge": "شريك الحلول الموثوق منذ عام 1986",
    "hero.title1": "في الصناعة والعمارة",
    "hero.title2": "حلول بروفيلات الألمنيوم",
    "hero.subtitle": "بطاقة بثق سنوية تبلغ 25,000 طن، وأكثر من 9,000 قالب بروفيل، وتصدير إلى 59 دولة في 5 قارات، نضيف الجودة والدقة لمشاريعكم.",
    "hero.getQuote": "اطلب عرض سعر",
    "hero.browseCatalogs": "تصفح الكتالوجات",
    "hero.callNow": "اتصل بنا الآن",

    // Quick Cards
    "quick.catalogs": "الكتالوج الرقمي",
    "quick.catalogsSub": "السلاسل المعمارية والصناعية",
    "quick.calc": "حاسبة الوزن",
    "quick.calcSub": "حاسبة وزن الألمنيوم والزنك",
    "quick.certs": "الشهادات",
    "quick.certsSub": "ISO 9001, CE, QUALICOAT",
    "quick.quote": "عرض سعر فوري",
    "quick.quoteSub": "أرسل رسوماتك الهندسية",

    // Stats Banner
    "stats.certs": "الشهادات",
    "stats.certsSub": "حصلنا على أكثر من 500 شهادة دولية.",
    "stats.projects": "المشاريع المنجزة",
    "stats.projectsSub": "أنجزنا بنجاح أكثر من 1,000 مشروع كبير.",
    "stats.team": "فريقنا الخبير",
    "stats.teamSub": "أكثر من 600 موظف متخصص وذو خبرة.",
    "stats.clients": "عملاؤنا حول العالم",
    "stats.clientsSub": "نخدم أكثر من 5,000 عميل في جميع أنحاء العالم.",

    // Manufacture Banner
    "mfg.title": "MANUFACTURE",
    "mfg.subtitle": "الشركة الرائدة في تركيا لتصنيع أنظمة الألمنيوم المعمارية والصناعية",
    "mfg.profiles": "+ 9000",
    "mfg.profilesLabel": "أنواع البروفيلات",
    "mfg.profilesSub": "قوالب قياسية ومخصصة للمشاريع",
    "mfg.employees": "+ 250",
    "mfg.employeesLabel": "موظف",
    "mfg.employeesSub": "فريق هندسي وإنتاجي متخصص",
    "mfg.countries": "59 دولة في 5 قارات",
    "mfg.countriesLabel": "59 دولة في 5 قارات",
    "mfg.countriesSub": "تصدير إلى أوروبا وأمريكا وآسيا وأفريقيا",

    // How We Do (Extrusion)
    "how.title": "كيف نعمل",
    "how.machinery": "أحدث خطوط مكابس البثق العالمية",
    "how.desc": "نعمل في مصنعنا بأدرنة بأحدث خطوط البثق العالمية لضمان أعلى مستويات الجودة والدقة والكفاءة في كل مرحلة من مراحل الإنتاج.",
    "how.force": "قوة البثق",

    // We Offer
    "offer.title": "ما نقدمه",
    "offer.sub": "حلول البثق والتصنيع",
    "offer.desc": "نحقق التوازن المثالي بين التكلفة والقيمة في السوق العالمي مع خدمات المعالجة الميكانيكية CNC ومعالجة الأسطح المتقدمة.",
    "offer.alloys": "سبائك الألمنيوم من الفئة 6000 — ألمنيوم + مغنيسيوم + سيليكون",
    "offer.machining": "المعالجة الميكانيكية (CNC)",
    "offer.surface": "معالجة الأسطح",
    "offer.anodizing": "الأنودة (Anodizing)",
    "offer.powder": "الطلاء الكهربائي بالبودرة (Powder Coating)",

    // Checkerboard Facilities
    "fac.badge": "منشآت متكاملة",
    "fac.title": "منشآتنا الإنتاجية وفق المعايير الدولية",
    "fac.subtitle": "على مساحة إجمالية 110,000 م² (30,000 م² مغلقة) في المنطقة الصناعية بأدرنة، إنتاج متكامل من البثق حتى الطلاء.",
    "fac.readMore": "تفاصيل أكثر",

    "fac.extTitle": "خطوط البثق (Extrusion)",
    "fac.extDesc": "تمتلك هلال للألمنيوم قدرة إنتاجية سنوية تبلغ 25,000 طن مع مكابس بأقطار 5 و6 و7 و8 بوصة لإنتاج بروفيلات معمارية وصناعية بدقة عالية.",

    "fac.cncTitle": "المعالجة الميكانيكية و CNC",
    "fac.cncDesc": "مراكز تشغيل CNC حديثة ومناشير قص دقيقة مزدوجة وخطوط تجميع العزل الحراري لإنتاج قطع جاهزة للتركيب.",

    "fac.anoTitle": "معالجة الأنودة (Anodizing)",
    "fac.anoDesc": "منشأة أنودة مؤتمتة بالكامل ومعتمدة من Qualanod بطاقة 16,500 طن سنوياً لتشطيبات مات ولامعة وملونة بمتانة فائقة.",

    "fac.powTitle": "الطلاء الكهربائي بالبودرة (Powder Coating)",
    "fac.powDesc": "خطوط طلاء عمودية وأفقية معتمدة من Qualicoat و Seaside بطاقة 18,000 طن سنوياً وبجميع ألوان RAL حتى طول 11,500 مم.",

    // Values (Why Hilal)
    "val.badge": "لماذا هلال للألمنيوم؟",
    "val.title": "الثقة والجودة والتسليم في الموعد منذ 1986",
    "val.v1t": "جودة لا تقبل المساومة",
    "val.v1d": "التزام كامل بمعايير ISO 9001 و CE و QUALANOD و QUALICOAT.",
    "val.v2t": "تنوع واسع في المنتجات",
    "val.v2d": "أكثر من 9,000 قالب للبروفيلات القياسية والمعمارية والخاصة.",
    "val.v3t": "رضا العملاء",
    "val.v3d": "استشارات هندسية قبل البيع ودعم فني قوي بعد البيع منذ 1986.",
    "val.v4t": "التسليم في الوقت المحدد",
    "val.v4d": "سلسلة إمداد موثوقة بفضل المخزون الواسع والشبكة اللوجستية المتكاملة.",
    "val.v5t": "استشارات فنية مجانية",
    "val.v5d": "دعم خبير في الرسومات الهندسية وتصميم القوالب واختيار السبائك والألوان.",
    "val.v6t": "قدرة تخزينية عالية",
    "val.v6d": "مخزون جاهز للشحن في مركزنا المكون من 9 طوابق في كاغيثانة ومصنع أدرنة.",

    // Sectors
    "sec.badge": "حلول القطاعات",
    "sec.title": "بروفيلات ألمنيوم مخصصة لكل قطاع",
    "sec.subtitle": "خبرة واسعة في الواجهات المعمارية وهياكل الطاقة الشمسية والسيارات والأنظمة الداخلية.",
    "sec.explore": "استكشف القطاع",

    // CTA
    "cta.title": "حل الألمنيوم الأمثل لمشروعك القادم",
    "cta.subtitle": "معكم منذ عام 1986 بفريقنا الهندسي وطاقتنا الإنتاجية البالغة 25,000 طن سنوياً.",
    "cta.quote": "اطلب عرض سعر الآن",
    "cta.contact": "تواصل مع فريقنا",
  },
} as const;

type TranslationKey = keyof typeof translations.tr;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey | string, defaultText?: string) => string;
  dir: "ltr" | "rtl";
  currentOption: LanguageOption;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "tr",
  setLanguage: () => {},
  t: (key) => key,
  dir: "ltr",
  currentOption: LANGUAGES[0],
});

const STORAGE_KEY = "hilal_language_preference";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("tr");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
      if (saved && (saved === "tr" || saved === "en" || saved === "ar" || saved === "de" || saved === "ru" || saved === "fa")) {
        setLanguageState(saved);
        document.documentElement.lang = saved;
        document.documentElement.dir = saved === "fa" || saved === "ar" ? "rtl" : "ltr";
      }
    } catch {
      // ignore
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "fa" || lang === "ar" ? "rtl" : "ltr";
    } catch {
      // ignore
    }
  };

  const currentOption = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const dir = currentOption.dir;

  const t = (key: TranslationKey | string, defaultText?: string): string => {
    const langDict = translations[language] as Record<string, string> | undefined;
    if (langDict && langDict[key]) {
      return langDict[key];
    }
    const trDict = translations.tr as Record<string, string>;
    if (trDict[key]) {
      return trDict[key];
    }
    return defaultText ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir, currentOption }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
