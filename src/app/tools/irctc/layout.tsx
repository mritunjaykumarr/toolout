import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rail Status Unavailable | ToolOut",
  description: "ToolOut rail status is currently unavailable. Find links to official Indian Railways train and PNR enquiry services.",
  robots: { index: false, follow: true },
  alternates: { canonical: "https://toolout.online/tools/irctc" },
};

export default function IrctcLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
