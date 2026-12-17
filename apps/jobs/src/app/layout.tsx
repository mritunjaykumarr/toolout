import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AuthProvider } from "@/components/AuthProvider";
import { COMING_SOON } from "@/lib/siteStatus";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#090e17" },
  ],
};

const comingSoonMetadata: Metadata = {
  metadataBase: new URL("https://jobs.toolout.online"),
  title: "ToolOut Jobs — Coming soon",
  description: "ToolOut Jobs is being built and is not open yet.",
  robots: { index: false, follow: true },
};

const liveMetadata: Metadata = {
  metadataBase: new URL("https://jobs.toolout.online"),
  title: {
    default: "ToolOut Jobs — Find Verified Careers & Hire Top Talent",
    template: "%s | ToolOut Jobs",
  },
  description:
    "Explore thousands of verified tech, sales, marketing, and engineering vacancies. Easy candidate applications and high-trust employer hiring.",
  keywords: [
    "jobs",
    "careers",
    "tech jobs",
    "developer jobs",
    "job search",
    "employment",
    "hiring",
    "ToolOut",
    "ToolOut Jobs",
  ],
  authors: [{ name: "ToolOut", url: "https://toolout.online" }],
  creator: "ToolOut",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://jobs.toolout.online",
    title: "ToolOut Jobs — Find Verified Careers & Hire Top Talent",
    description:
      "A modern, transparent recruitment portal connecting candidates with verified employers.",
    siteName: "ToolOut Jobs",
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolOut Jobs — Find Verified Careers & Hire Top Talent",
    description:
      "A modern, transparent recruitment portal connecting candidates with verified employers.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const metadata: Metadata = COMING_SOON ? comingSoonMetadata : liveMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (COMING_SOON) {
    return (
      <html lang="en" className={inter.variable}>
        <body className="min-h-screen antialiased">
          <main>{children}</main>
        </body>
      </html>
    );
  }

  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col antialiased">
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
