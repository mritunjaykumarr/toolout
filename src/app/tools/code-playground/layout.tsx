import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/playground",
    "Free Frontend Code Playground — HTML, CSS & JS Sandbox | ToolOut",
    "Live interactive web prototyping canvas. Write and execute HTML5, CSS3, and modern JavaScript with real-time rendered preview in an isolated client sandbox."
  ),
  robots: { index: false, follow: true },
  keywords: [
    "html css js sandbox",
    "online code playground",
    "frontend prototyping tool",
    "live html editor",
    "codepen alternative free",
    "toolout code playground",
  ],
};

export default function CodePlaygroundLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
