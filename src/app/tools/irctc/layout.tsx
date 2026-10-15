import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/irctc", "Rail Status Unavailable | ToolOut", "ToolOut rail status is currently unavailable. Find links to official Indian Railways train and PNR enquiry services."),
  robots: { index: false, follow: true }
};

export default function IrctcLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
