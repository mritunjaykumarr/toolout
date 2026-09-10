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
    default: "ToolOut — Free Online PDF Editor, Word to PDF, PDF Compressor & Developer Utilities",
    template: "%s | ToolOut"
  },
  description: "100% free, private, client-side online tools. Edit and sign PDFs in browser, compress PDF sizes by up to 70%, convert Word to PDF, extract PDF to Word, convert JPG/PNG/MP4 to MP3, and send bulk emails via official Gmail API.",
  keywords: [
    "ToolOut",
    "free pdf editor",
    "edit pdf online",
    "sign pdf online",
    "pdf compressor",
    "compress pdf online",
    "word to pdf converter",
    "docx to pdf",
    "pdf to word",
    "pdf to docx",
    "merge pdf",
    "split pdf",
    "watermark pdf",
    "mp4 to mp3 converter",
    "jpg to png converter",
    "bulk email sender",
    "gmail api campaign",
    "recruiter jd matcher",
    "ats resume checker",
    "domain whois lookup",
    "opengraph previewer",
    "json to typescript",
    "privacy focused online tools"
  ],
  authors: [{ name: "ToolOut", url: "https://toolout.online" }],
  creator: "ToolOut",
  publisher: "ToolOut",
  metadataBase: new URL("https://toolout.online"),
  alternates: {
    canonical: "https://toolout.online",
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
    title: "ToolOut — Free Online PDF Editor, Converters & Developer Utilities",
    description: "Edit PDFs, compress files, convert Word to PDF, convert media, and broadcast bulk emails. 100% in-browser with zero server uploads.",
    url: "https://toolout.online",
    siteName: "ToolOut",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolOut — Free Online PDF Editor & Developer Utilities",
    description: "Fast, private, client-side online tools with zero uploads.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} antialiased bg-black text-white min-h-screen flex flex-col selection:bg-white/20 selection:text-white`}>
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
