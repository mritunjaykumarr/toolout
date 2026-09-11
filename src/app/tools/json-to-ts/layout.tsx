import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free JSON to TypeScript Converter — Strict Type Generator | ToolOut",
  description: "Instantly transform nested JSON payloads into strictly-typed TypeScript interfaces. Supports deep objects, array union types, and nullable values with 1-click clipboard export.",
  keywords: [
    "json to typescript",
    "convert json to ts interface",
    "json schema to typescript",
    "typescript interface generator",
    "json type generator online",
    "free json to ts",
    "toolout json to ts"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/json-to-ts",
  },
  openGraph: {
    title: "Free JSON to TypeScript Converter — Strict Type Generator | ToolOut",
    description: "Transform raw JSON into clean, production-ready TypeScript interfaces. 100% private in-browser.",
    url: "https://toolout.online/tools/json-to-ts",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free JSON to TypeScript Converter | ToolOut",
    description: "Convert JSON payloads into strictly typed TypeScript definitions.",
    images: ["https://toolout.online/og-image.png"],
  }
};

export default function JsonToTsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
