import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./redesign.css";
import ToolPreferences from "@/components/ToolPreferences";
import AuthProvider from "@/components/AuthProvider";
import { ADSENSE_CLIENT } from "@/lib/site-config";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import SmoothScroll from "@/components/SmoothScroll";
import AdSenseScript from "@/components/AdSenseScript";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#F4EFE6",
};

export const metadata: Metadata = {
  title: {
    default: "ToolOut — Free Online Tools: ATS Resume Builder, PDF Editor & QR Generator",
    template: "%s",
  },
  description:
    "Free online tools for PDFs, images, resumes, text, and code. Find a useful workspace, save your favorites, and finish everyday tasks in your browser.",
  keywords: [
    "toolout",
    "toolout online",
    "free online tools",
    "ats resume builder",
    "free ats resume builder",
    "ai resume builder free",
    "pdf editor free",
    "edit pdf online free",
    "qr code generator",
    "custom qr code maker",
    "word counter online",
    "invoice generator free",
    "image compressor free",
    "json formatter online",
    "diff checker online",
    "upi qr code generator",
    "hd background remover",
    "ai background removal",
    "remove background from image",
    "professional background remover",
    "free background remover",
    "online background remover",
    "transparent background tool",
    "image background removal",
    "ai photo editor",
    "background extraction",
    "object segmentation",
    "background remover software",
    "remove background online",
    "background remover free"
  ],
  authors: [{ name: "ToolOut", url: "https://www.toolout.online" }],
  creator: "ToolOut",
  publisher: "ToolOut",
  metadataBase: new URL("https://www.toolout.online"),
  alternates: {
    canonical: "https://www.toolout.online",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.svg" },
    ],
    shortcut: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "ToolOut — Free Online Tools: ATS Resume Builder, PDF Editor & QR Generator",
    description:
      "Free PDF, image, resume, QR code, text, and developer tools. Simple workspaces for everyday tasks.",
    url: "https://www.toolout.online",
    siteName: "ToolOut",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://www.toolout.online/og-image.png",
        secureUrl: "https://www.toolout.online/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "ToolOut — Free Online Tools: ATS Resume Builder, PDF Editor & Developer Tools Suite",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@toolout_online",
    creator: "@toolout_online",
    title: "ToolOut — Free Online Tools: ATS Resume Builder, PDF Editor & QR Generator",
    description:
      "Free browser tools for resumes, PDFs, images, QR codes, and everyday developer tasks.",
    images: [
      {
        url: "https://www.toolout.online/og-image.png",
        alt: "ToolOut Online Tools Suite",
      },
    ],
  },
  category: "technology",
  classification: "Free Online Tools, PDF Utilities & ATS Resume Software",
  applicationName: "ToolOut",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || "",
    yahoo: process.env.NEXT_PUBLIC_YAHOO_VERIFICATION || "",
    other: {
      "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || "",
    },
  },
  other: {
    "google-adsense-account": ADSENSE_CLIENT,
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "ToolOut",
    "mobile-web-app-capable": "yes",
    "theme-color": "#07101c",
    "msapplication-TileColor": "#07101c",
    "rating": "General",
    "revisit-after": "1 days",
    "distribution": "Global",
    "target": "all",
    "HandheldFriendly": "True",
  },
};

const globalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": "https://www.toolout.online/#website", name: "ToolOut", url: "https://www.toolout.online", description: "Free online tools for everyday tasks.", publisher: { "@id": "https://www.toolout.online/#organization" } },
    { "@type": "Organization", "@id": "https://www.toolout.online/#organization", name: "ToolOut", url: "https://www.toolout.online", logo: "https://www.toolout.online/icon.svg" }
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <head>
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
        {/* Resource hints for Core Web Vitals speed & SEO */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
        <link rel="dns-prefetch" href="https://challenges.cloudflare.com" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />

        {/* No-flash theme initialization script (supports system preference and saved user choice) */}
        <script
          id="toolout-theme-init"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var stored=localStorage.getItem('toolout-theme');var theme=stored||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',theme);if(theme==='dark'){document.documentElement.classList.add('dark');document.documentElement.classList.remove('light');}else{document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');}}catch(e){}})();`,
          }}
        />

        {/* Global Structured Data JSON-LD for Search Engines */}
        <script
          id="toolout-global-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased min-h-screen flex flex-col`}
        suppressHydrationWarning
      >
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WR2JRSP7"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}

        {/* Next.js Managed Third-Party Scripts: Loaded after hydration to eliminate hydration mismatch */}
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-WR2JRSP7');`,
          }}
        />
        <AdSenseScript />

        <ThemeProvider>
          <AuthProvider>
            <ToolPreferences>
              <SmoothScroll />
              <Header />
              <main id="main-content" className="flex-1 w-full max-w-full">
                {children}
              </main>
              <Footer />
            </ToolPreferences>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
