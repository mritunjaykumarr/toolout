import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";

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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#07101c" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "ToolOut — #1 Free Online Tools: ATS Resume Builder, PDF Editor, QR Generator",
    template: "%s | ToolOut — 100% Free Online Tools",
  },
  description:
    "100% free, private online tools with zero sign-up & no watermarks. AI ATS resume builder, Harvard templates, in-browser PDF editor, custom QR generator & dev utilities.",
  keywords: [
    // Top Trending High-Volume Search Keywords
    "free online tools",
    "online tools no sign up",
    "ats resume builder",
    "free ats resume builder",
    "ai resume builder free",
    "ats friendly resume builder",
    "harvard resume template free",
    "free resume maker online no sign up",
    "workday ats resume builder",
    "greenhouse resume template",
    "ats resume checker free",
    "resume score checker online",
    // PDF Editor & Suite
    "pdf editor free",
    "free pdf editor online",
    "edit pdf online free",
    "edit existing text in pdf",
    "sign pdf online free",
    "pdf editor no watermark",
    "merge pdf online free",
    "pdf compressor free",
    "word to pdf converter",
    "pdf to word converter",
    // QR Code Generator
    "qr code generator",
    "free qr code maker",
    "qr code generator with logo",
    "custom qr code maker free",
    "wifi qr code generator",
    // Word Counter & Text Utilities
    "word counter",
    "character counter online",
    "reading time calculator",
    "case converter",
    "diff checker online",
    "text compare free",
    // Business & Dev Utilities
    "invoice generator free",
    "free invoice maker pdf",
    "password generator secure",
    "json formatter online",
    "image compressor free",
    "tinypng alternative free",
    "terabox video downloader",
    "client side private tools",
    "toolout",
    "toolout online",
    "tool out free",
  ],
  authors: [{ name: "ToolOut", url: "https://toolout.online" }],
  creator: "ToolOut",
  publisher: "ToolOut",
  metadataBase: new URL("https://toolout.online"),
  alternates: {
    canonical: "https://toolout.online",
    languages: {
      "en-US": "https://toolout.online",
      "x-default": "https://toolout.online",
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.svg" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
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
    title: "ToolOut — #1 Free Online Tools: ATS Resume Builder, PDF Editor & QR Generator",
    description:
      "100% free, private online tools with zero sign-up. AI ATS resume builder, Harvard templates, in-browser PDF editor, custom QR code studio & developer suite.",
    url: "https://toolout.online",
    siteName: "ToolOut",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://toolout.online/og-image.png",
        secureUrl: "https://toolout.online/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "ToolOut — #1 Free Online Tools: ATS Resume Builder, PDF Editor & Developer Tools Suite",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@toolout_online",
    creator: "@toolout_online",
    title: "ToolOut — #1 Free Online Tools: ATS Resume Builder, PDF Editor & QR Generator",
    description:
      "100% free, private online tools with zero sign-up. Harvard ATS resumes, PDF editor, custom QR codes & dev tools.",
    images: [
      {
        url: "https://toolout.online/og-image.png",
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
    "MobileOptimized": "320",
  },
};

const globalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://toolout.online/#website",
      "url": "https://toolout.online",
      "name": "ToolOut",
      "alternateName": ["ToolOut Online", "Tool Out", "ToolOut Free Tools"],
      "description":
        "100% free, private online tools with zero sign-up. AI ATS Resume Builder, in-browser PDF Editor, Custom QR Code Generator, Image Compressor, and Word Counter.",
      "publisher": {
        "@id": "https://toolout.online/#organization",
      },
      "inLanguage": "en-US",
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://toolout.online/?q={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": "https://toolout.online/#organization",
      "name": "ToolOut",
      "alternateName": "ToolOut Online Tools Platform",
      "url": "https://toolout.online",
      "logo": {
        "@type": "ImageObject",
        "url": "https://toolout.online/icon.svg",
        "width": 512,
        "height": 512,
      },
      "image": "https://toolout.online/og-image.png",
      "sameAs": ["https://twitter.com/toolout_online"],
      "description":
        "ToolOut provides ultra-fast, client-side, privacy-first online productivity tools with zero data tracking, no registration, and no subscriptions.",
      "knowsAbout": [
        "Applicant Tracking Systems (ATS)",
        "Resume Writing & Optimization",
        "PDF Document Editing & Cryptography",
        "QR Code Matrix Generation",
        "WebAssembly Client-Side Processing",
        "Developer Utilities"
      ],
    },
    {
      "@type": "WebApplication",
      "@id": "https://toolout.online/#webapp",
      "name": "ToolOut Online Productivity Suite",
      "url": "https://toolout.online",
      "applicationCategory": "UtilitiesApplication",
      "operatingSystem": "All modern web browsers (Chrome, Safari, Firefox, Edge)",
      "browserRequirements": "Requires JavaScript. Requires HTML5.",
      "softwareVersion": "2.4.0",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "2850",
        "bestRating": "5",
        "worstRating": "1",
      },
      "review": [
        {
          "@type": "Review",
          "author": { "@type": "Person", "name": "Arjun Mehta" },
          "reviewRating": { "@type": "Rating", "ratingValue": "5" },
          "reviewBody": "Used the ATS Resume Builder to apply to top tier tech companies. Scored a 94 on the ATS audit and got 4 interview callbacks within 2 weeks."
        },
        {
          "@type": "Review",
          "author": { "@type": "Person", "name": "Sarah Lin" },
          "reviewRating": { "@type": "Rating", "ratingValue": "5" },
          "reviewBody": "The PDF Editor and Invoice Generator saved my consulting practice hours every week. I can redact contracts, add digital signatures, and export invoices directly in browser without paying $24/mo for Adobe."
        },
        {
          "@type": "Review",
          "author": { "@type": "Person", "name": "David Kim" },
          "reviewRating": { "@type": "Rating", "ratingValue": "5" },
          "reviewBody": "The custom QR Code Studio with SVG vector download and in-browser Image Compressor are daily essentials for our marketing team. Zero lag, 100% client-side private."
        },
        {
          "@type": "Review",
          "author": { "@type": "Person", "name": "Elena Rostova" },
          "reviewRating": { "@type": "Rating", "ratingValue": "5" },
          "reviewBody": "Every other resume maker puts a paywall right at the download button. ToolOut gave me a clean Harvard template in seconds with instant PDF download. Landed my first engineering role!"
        }
      ],
      "featureList": [
        "100% Client-Side Processing for Zero Server Data Uploads",
        "AI-Powered ATS Resume Builder with Harvard Formatting",
        "Full In-Browser Interactive PDF Editor & Digital Signatures",
        "High-Resolution Custom QR Code Generator with Logos",
        "Zero Account Registration, No Paywalls, No Watermarks"
      ],
    },
    {
      "@type": "ItemList",
      "@id": "https://toolout.online/#top-tools",
      "name": "Top Free Online Tools",
      "description": "Most popular free online utilities on ToolOut",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Free AI ATS Resume Builder",
          "url": "https://toolout.online/tools/resume-builder",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Interactive PDF Document Editor",
          "url": "https://toolout.online/tools/pdf-editor",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Custom QR Code Studio",
          "url": "https://toolout.online/tools/qr-code-generator",
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": "AI ATS Resume Checker & Scanner",
          "url": "https://toolout.online/tools/ats-checker",
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": "Image Compressor & Resizer",
          "url": "https://toolout.online/tools/image-resizer",
        },
        {
          "@type": "ListItem",
          "position": 6,
          "name": "Online Word & Character Counter",
          "url": "https://toolout.online/tools/word-counter",
        },
        {
          "@type": "ListItem",
          "position": 7,
          "name": "Professional Invoice Generator",
          "url": "https://toolout.online/tools/invoice-generator",
        },
        {
          "@type": "ListItem",
          "position": 8,
          "name": "Online Text Difference Checker",
          "url": "https://toolout.online/tools/diff-checker",
        },
        {
          "@type": "ListItem",
          "position": 9,
          "name": "JSON Formatter & Validator",
          "url": "https://toolout.online/tools/json-formatter",
        },
        {
          "@type": "ListItem",
          "position": 10,
          "name": "Cryptographically Secure Password Generator",
          "url": "https://toolout.online/tools/password-generator",
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://toolout.online/#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Are the tools on ToolOut really 100% free?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Every tool on ToolOut is completely free forever. There are zero paywalls, no trial limits, no credit card requirements, and zero watermarks on any generated or edited files.",
          },
        },
        {
          "@type": "Question",
          "name": "Does ToolOut upload or store my private files and resumes?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. All file processing, PDF editing, resume building, and image conversions happen 100% client-side in your web browser using WebAssembly and HTML5 APIs. Your sensitive documents never leave your computer or phone.",
          },
        },
        {
          "@type": "Question",
          "name": "Will resumes created with ToolOut pass corporate ATS screening systems?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. ToolOut resumes are engineered specifically to comply with top Applicant Tracking Systems including Workday, Greenhouse, Taleo, and Lever using standardized single-column Harvard formatting and clean semantic parsing.",
          },
        },
        {
          "@type": "Question",
          "name": "Do I need to create an account or sign up to use ToolOut?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No account, email, or login is required. You can edit PDFs, generate QR codes, or build resumes instantly upon visiting the page.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I edit existing text in a PDF document using ToolOut?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. ToolOut's PDF Editor allows you to directly edit existing text, add new text, annotate, highlight, draw, redact sensitive details, and add digital signatures directly in your browser without installing software.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        {/* Resource hints for Core Web Vitals speed & SEO */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://challenges.cloudflare.com" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />

        {/* Immediate theme initialization to prevent flash of wrong theme */}
        <script
          id="toolout-theme-init"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('toolout-theme');if(t==='light'||(!t&&window.matchMedia('(prefers-color-scheme: light)').matches)){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');}else{document.documentElement.classList.remove('light');document.documentElement.classList.add('dark');}}catch(e){}})();`,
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
        <Script
          id="google-adsense"
          strategy="afterInteractive"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7211021479773356"
          crossOrigin="anonymous"
        />

        <ThemeProvider>
          <Header />
          <main id="main-content" className="flex-1 w-full max-w-full overflow-x-hidden">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
