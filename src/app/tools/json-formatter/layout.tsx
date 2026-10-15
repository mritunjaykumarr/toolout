import { pageMetadata } from "@/lib/seo";
import ToolHelp from "@/components/ToolHelp";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/json-formatter", "Free JSON Formatter & Validator — Beautify & Minify JSON | ToolOut", "Format, validate, beautify, and minify JSON online in real-time. Interactive collapsible tree view, syntax error diagnostics, and 1-click clipboard export. 100% private in-browser."),
  keywords: [
    "json formatter",
    "json beautifier",
    "json validator",
    "format json online",
    "json minifier",
    "beautify json",
    "json syntax checker",
    "tree view json",
    "clean json online",
    "toolout json formatter"
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/json-formatter#software",
      "name": "ToolOut JSON Formatter, Validator & Beautifier",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description": "Real-time JSON syntax validation with line/column pointers, indentation formatting, minify mode, and interactive collapsible tree view."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "JSON Formatter", "item": "https://www.toolout.online/tools/json-formatter" }
      ]
    }
  ]
};

export default function JsonFormatterLayout({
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
      <ToolHelp tool="json-formatter" />
    </>
  );
}
