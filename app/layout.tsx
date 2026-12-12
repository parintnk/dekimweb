import type { Metadata } from "next";
import { Playfair_Display, Sarabun } from "next/font/google";
import "./globals.css";
import Analytics from "./components/analytics";
import ContactFab from "./components/contact-fab";
import Footer from "./components/footer";
import GoogleTranslate from "./components/google-translate";
import GsapEffects from "./components/gsap-effects";
import HideOnAdmin from "./components/hide-on-admin";
import MobileCtaBar from "./components/mobile-cta-bar";
import Navbar from "./components/navbar";
import { FACEBOOK_URL, INSTAGRAM_URL, SITE_URL, TIKTOK_URL } from "./contact";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const sarabun = Sarabun({
  variable: "--font-sarabun",
  // each weight × subset is a preloaded font file competing with the hero image; 300 was unused
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "thai"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "คลินิกความงาม เชียงใหม่ ฟิลเลอร์ โบท็อกซ์ Mounjaro ดูแลโดยแพทย์ | Dr. KIM Clinic",
    template: "%s | Dr. KIM Clinic เชียงใหม่",
  },
  description:
    "คลินิกเวชกรรมความงามในเชียงใหม่ ดูแลโดยแพทย์ทุกเคส — Botox, Filler, Biostimulator, Mounjaro ลดน้ำหนัก, เลเซอร์ เปิดทุกวัน 11.00–20.00 น. จองคิวทางไลน์ @doctorkimcnx",
  // ponytail: "./" resolves per-route against metadataBase — one line, every page canonical
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: "Dr. KIM Clinic",
    title: "Dr. KIM Clinic เชียงใหม่ — คลินิกความงาม ดูแลโดยแพทย์",
    description:
      "คลินิกเวชกรรมความงามในเชียงใหม่ ดูแลโดยแพทย์ทุกเคส เปิดทุกวัน 11.00–20.00 น.",
    images: [{ url: "/clinic/storefront.jpg", width: 1536, height: 1024 }],
  },
  twitter: { card: "summary_large_image" },
};

// ponytail: only facts already published on the site — no invented ratings or geo.
const clinicJsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  name: "Dr. KIM Clinic — หมอคิมคลินิกเวชกรรม เชียงใหม่",
  url: SITE_URL,
  image: `${SITE_URL}/clinic/storefront.jpg`,
  telephone: "+66-84-609-2027",
  // ponytail: tells Google this is an aesthetic clinic, not general practice — it was
  // showing up for "คลินิกหูคอจมูก / คลินิกใกล้ฉัน" instead of filler/botox/Mounjaro queries
  medicalSpecialty: ["Dermatology", "PlasticSurgery"],
  areaServed: { "@type": "City", name: "เชียงใหม่" },
  availableService: [
    { "@type": "MedicalProcedure", name: "ฉีดโบท็อกซ์ (Botox)" },
    { "@type": "MedicalProcedure", name: "ฉีดฟิลเลอร์ (Filler)" },
    { "@type": "MedicalProcedure", name: "Biostimulator กระตุ้นคอลลาเจน" },
    { "@type": "MedicalProcedure", name: "Mesotherapy เมโสหน้าใส" },
    {
      "@type": "MedicalProcedure",
      name: "โปรแกรมลดน้ำหนัก Mounjaro (Tirzepatide)",
    },
    { "@type": "MedicalProcedure", name: "HIFU / RF ยกกระชับหน้า" },
    { "@type": "MedicalProcedure", name: "IV Drip วิตามินทางหลอดเลือด" },
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "72/1 ถ.รัตนโกสินทร์ ต.วัดเกต",
    addressLocality: "อ.เมืองเชียงใหม่",
    addressRegion: "เชียงใหม่",
    postalCode: "50000",
    addressCountry: "TH",
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    opens: "11:00",
    closes: "20:00",
  },
  sameAs: [FACEBOOK_URL, INSTAGRAM_URL, TIKTOK_URL],
  priceRange: "฿790–฿24,900",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${playfair.variable} ${sarabun.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* hero/promo images come from Supabase storage — open the connection before they're found */}
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_SUPABASE_URL} />
        {/* Google Tag Manager */}
        {/* eslint-disable-next-line @next/next/next-script-for-ga */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-NXVHK76T');`,
          }}
        />
        {/* End Google Tag Manager */}
        {/* Ahrefs Web Analytics */}
        <script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="V84dBpQq4ZQVWUOnA8CAwA"
          async
        />
        {/* ponytail: runs before paint so dark mode never flashes white. Inline is the point — a
            deferred script would paint light first. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.theme!=="light")document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NXVHK76T"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        <HideOnAdmin>
          <Navbar />
        </HideOnAdmin>
        {/* ponytail: pb clears the fixed mobile LINE bar */}
        <main id="main" className="flex-1 pb-20 md:pb-0">
          {children}
        </main>
        <HideOnAdmin>
          <Footer />
          <ContactFab />
          <MobileCtaBar />
          <GoogleTranslate />
        </HideOnAdmin>
        <GsapEffects />
        <Analytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(clinicJsonLd) }}
        />
      </body>
    </html>
  );
}
