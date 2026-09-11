import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ToolOut — Free Online PDF, Image & Dev Tools",
    template: "%s | ToolOut"
  },
  description: "100% free, private online tools. Compress and resize images with 70%+ savings, edit existing text and sign PDFs directly in browser, convert Word to PDF, extract PDF to Word, and send bulk emails via official Gmail API. Zero server uploads.",
  keywords: [
    // Brand keywords
    "ToolOut",
    "tool out",
    "toolout online",
    "toolout.online",
    "tool out free",
    // Image Compressor & Resizer top keywords
    "image compressor",
    "free image compressor",
    "compress image online",
    "image resizer",
    "resize image online",
    "compress jpeg online",
    "compress png online",
    "reduce image size in kb",
    "convert to webp online",
    "tinypng free alternative",
    // PDF Editor top keywords
    "pdf editor",
    "free pdf editor",
    "edit pdf online",
    "edit pdf text online",
    "edit existing text in pdf",
    "sign pdf online free",
    "redact pdf online",
    "free pdf tools online",
    "ilovepdf alternative free",
    "annotate pdf online",
    // PDF Suite & Converters
    "pdf compressor",
    "compress pdf online",
    "reduce pdf size online",
    "word to pdf converter",
    "docx to pdf",
    "pdf to word converter",
    "pdf to docx",
    "merge pdf online",
    "split pdf online",
    // Media & Outreach
    "mp4 to mp3 converter",
    "jpg to png converter",
    "bulk email sender free",
    "gmail api cold email tool",
    "recruiter jd matcher",
    "ats resume checker free"
  ],
  authors: [{ name: "ToolOut", url: "https://toolout.online" }],
  creator: "ToolOut",
  publisher: "ToolOut",
  metadataBase: new URL("https://toolout.online"),
  alternates: {
    canonical: "https://toolout.online",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.svg" }
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "ToolOut — Free Online PDF, Image & Dev Tools",
    description: "100% client-side free online tools. Compress images, edit existing PDF text, sign documents, and convert files with zero server uploads.",
    url: "https://toolout.online",
    siteName: "ToolOut",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://toolout.online/og-image.png",
        width: 1200,
        height: 630,
        alt: "ToolOut — Free Online PDF, Image & Developer Tools",
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolOut — Free Online PDF, Image & Dev Tools",
    description: "Fast, private, client-side online tools with zero uploads. Edit PDFs, compress images, and convert documents.",
    images: ["https://toolout.online/og-image.png"],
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
      "description":
        "100% free, private online tools. Compress images, edit existing PDF text, convert files, send bulk emails, and build AI-powered ATS resumes.",
      "publisher": {
        "@id": "https://toolout.online/#organization",
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://toolout.online/?search={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": "https://toolout.online/#organization",
      "name": "ToolOut",
      "url": "https://toolout.online",
      "logo": "https://toolout.online/icon.svg",
      "sameAs": ["https://twitter.com/toolout_online"],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7211021479773356"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} antialiased bg-[#050505] text-white min-h-screen flex flex-col selection:bg-white/20 selection:text-white`}>
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
