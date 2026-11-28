import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/playground",
    "Free Frontend Code Playground — HTML, CSS & JS Sandbox | ToolOut",
    "Live interactive web prototyping canvas. Write and execute HTML5, CSS3, and modern JavaScript with real-time rendered preview in an isolated client sandbox."
  ),
  keywords: [
    "html css js sandbox",
    "online code playground",
    "frontend prototyping tool",
    "live html editor",
    "codepen alternative free",
    "js fiddle free",
    "toolout code playground",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/playground#software",
      "name": "ToolOut Interactive Code Playground & Web Sandbox",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description":
        "In-browser frontend development sandbox executing HTML, CSS, and modern JavaScript in an isolated iframe environment.",
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Code Playground", "item": "https://www.toolout.online/tools/playground" },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How does the in-browser code execution sandbox work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The playground embeds an isolated iframe with restricted sandbox attributes (allow-scripts). Your HTML, CSS styles, and JavaScript scripts are synthesized and rendered in real time without executing arbitrary server-side code.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I test modern CSS features like Flexbox and CSS Grid?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. The preview uses your native browser engine, supporting CSS Grid, Flexbox, CSS Variables (Custom Properties), animations, media queries, and Container Queries.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I import external CSS or JavaScript libraries?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. You can include CDN <link> or <script> tags (such as Tailwind CDN, Bootstrap, FontAwesome, or Lucide icons) directly inside the HTML pane.",
          },
        },
        {
          "@type": "Question",
          "name": "Is my prototype code saved across browser refreshes?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Your code is automatically saved to your browser local storage so you do not lose your work when refreshing the tab or navigating away.",
          },
        },
      ],
    },
  ],
};

export default function PlaygroundLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
