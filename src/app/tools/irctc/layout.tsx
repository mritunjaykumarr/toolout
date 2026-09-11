import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "IRCTC Rail Status Radar — Live Train Running Tracker & PNR | ToolOut",
  description: "Check live Indian Railways PNR confirmation probability, track real-time train running status with station delays, and lookup railway timetables instantly.",
  keywords: [
    "irctc pnr status check",
    "live train running status",
    "train delay radar",
    "railway enquiry online",
    "indian railways pnr tracker",
    "station to station train route",
    "toolout irctc"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/irctc",
  },
  openGraph: {
    title: "IRCTC Rail Status Radar — Live Train Running Tracker & PNR | ToolOut",
    description: "Real-time PNR confirmation radar, live train GPS tracker, and route timetables.",
    url: "https://toolout.online/tools/irctc",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "IRCTC Rail Status Radar | ToolOut",
    description: "Track live train status and PNR confirmation radar.",
    images: ["https://toolout.online/og-image.png"],
  }
};

export default function IrctcLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
