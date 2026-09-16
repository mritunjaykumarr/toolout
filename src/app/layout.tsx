import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: {
    default: "ToolOut — Free ATS Resume Builder, PDF Editor, QR Generator & Online Tools",
    template: "%s | ToolOut"
  },
  description: "100% free, private online tools with zero sign-up and zero watermarks. Build ATS-friendly Harvard resumes, edit and sign PDFs in-browser, generate custom QR codes with logos, compress images by 80%, calculate word count, create PDF invoices, and compare text differences. Zero server uploads.",
  keywords: [
    // Primary High-Traffic Search Keywords & Common Typos
    "resume builder",
    "resume buildrr",
    "ats resume builder",
    "free resume maker online no sign up",
    "free resume builder",
    "harvard resume template free",
    "cv builder",
    "cv maker free",
    "ai resume builder free",
    "ats friendly resume",
    "workday ats resume",
    "greenhouse resume template",
    // QR Code Generator
    "qr code generator",
    "free qr code maker",
    "qr code with logo",
    "wifi qr code generator",
    "custom qr code maker",
    // PDF Editor & Suite
    "pdf editor",
    "free pdf editor",
    "edit pdf online",
    "edit existing text in pdf",
    "sign pdf online free",
    "pdf compressor",
    "word to pdf converter",
    "pdf to word converter",
    "merge pdf online",
    // Word Counter & Text
    "word counter",
    "character counter",
    "reading time calculator",
    "case converter",
    "diff checker",
    "text compare online",
    // Business & Security
    "invoice generator free",
    "free invoice maker pdf",
    "password generator",
    "json formatter",
    "image compressor",
    "tinypng free alternative",
    "toolout",
    "toolout online",
    "tool out free"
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
    title: "ToolOut — Free ATS Resume Builder, PDF Editor & Online Tools",
    description: "100% free, private online tools. Harvard ATS resume builder, interactive PDF editor, custom QR code maker, and developer suite with zero server uploads.",
    url: "https://toolout.online",
    siteName: "ToolOut",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://toolout.online/og-image.png",
        width: 1200,
        height: 630,
        alt: "ToolOut — Free ATS Resume Builder, PDF Editor & Developer Tools Suite",
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolOut — Free ATS Resume Builder, PDF Editor & Online Tools",
    description: "Build ATS resumes, edit PDFs, generate QR codes, and compress media 100% client-side with zero server tracking.",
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
        "100% free, private online tools. AI ATS Resume Builder, PDF Editor, QR Code Studio, Image Compressor, Word Counter, and Invoice Generator.",
      "publisher": {
        "@id": "https://toolout.online/#organization",
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://toolout.online/?q={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
      "hasPart": [
        {
          "@type": "WebPage",
          "name": "Free ATS Resume Builder",
          "url": "https://toolout.online/tools/resume-builder",
          "description": "Build Harvard-format, ATS-friendly resumes that pass Workday, Taleo, and Greenhouse parsers."
        },
        {
          "@type": "WebPage",
          "name": "Custom QR Code Studio",
          "url": "https://toolout.online/tools/qr-code-generator",
          "description": "Generate high-resolution custom QR codes with colors, Wi-Fi keys, and logo overlays."
        },
        {
          "@type": "WebPage",
          "name": "Interactive PDF Document Editor",
          "url": "https://toolout.online/tools/pdf-editor",
          "description": "Edit existing text, sign documents, and annotate PDFs directly in your web browser."
        },
        {
          "@type": "WebPage",
          "name": "Online Word & Text Counter",
          "url": "https://toolout.online/tools/word-counter",
          "description": "Real-time word count, character count, reading time calculator, and keyword frequency analyzer."
        },
        {
          "@type": "WebPage",
          "name": "Free Online Invoice Generator",
          "url": "https://toolout.online/tools/invoice-generator",
          "description": "Generate professional itemized invoices and download print-ready vector PDFs."
        }
      ]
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
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('toolout-theme');if(t==='light'||(!t&&window.matchMedia('(prefers-color-scheme: light)').matches)){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');}else{document.documentElement.classList.remove('light');document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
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
      <body className={`${inter.variable} ${jetbrainsMono.variable} antialiased min-h-screen flex flex-col`}>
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
