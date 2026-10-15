import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/json-to-ts", "Free JSON to TypeScript Converter — Strict Type Generator | ToolOut", "Instantly transform nested JSON payloads into strictly-typed TypeScript interfaces. Supports deep objects, array union types, and nullable values with 1-click clipboard export."),
  keywords: [
    "json to typescript",
    "convert json to ts interface",
    "json schema to typescript",
    "typescript interface generator",
    "json type generator online",
    "free json to ts",
    "toolout json to ts"
  ]
};

export default function JsonToTsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
