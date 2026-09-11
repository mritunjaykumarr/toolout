import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Frontend Code Playground — HTML, CSS & JS Sandbox | ToolOut",
  description: "Live interactive web prototyping canvas. Write and execute HTML5, CSS3, and modern JavaScript with real-time rendered preview in an isolated client sandbox.",
  keywords: [
    "html css js sandbox",
    "online code playground",
    "frontend prototyping tool",
    "live html editor",
    "codepen alternative free",
    "js fiddle free",
    "toolout code playground"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/playground",
  },
  openGraph: {
    title: "Free Frontend Code Playground — HTML, CSS & JS Sandbox | ToolOut",
    description: "Execute and test client code with instantaneous live preview. Zero configuration required.",
    url: "https://toolout.online/tools/playground",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Frontend Code Playground | ToolOut",
    description: "Write and preview HTML, CSS, and JS in real-time in an in-browser sandbox.",
    images: ["https://toolout.online/og-image.png"],
  }
};

export default function PlaygroundLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
