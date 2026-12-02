import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "UPI QR Code Generator with Amount & Standee | ToolOut";
const description =
  "Generate scannable UPI payment QR codes with locked amount & payee note for GPay, PhonePe, Paytm, BHIM & CRED. Export 1024px PNG, vector SVG & A4 standee.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/upi-qr-generator", title, description),
  keywords: [
    "upi qr code generator",
    "dynamic upi qr code",
    "upi qr generator with amount",
    "google pay qr code generator",
    "phonepe qr code maker",
    "paytm upi qr generator",
    "bhim upi qr maker",
    "upi payment link generator",
    "printable upi standee",
    "free upi qr code",
    "toolout upi",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/upi-qr-generator",
  name: "ToolOut Dynamic UPI QR Code Studio",
  breadcrumbName: "UPI QR Code Generator",
  description,
  applicationCategory: "BusinessApplication",
  priceCurrency: "INR",
  featureList: [
    "NPCI upi://pay compliant QR codes with locked or open rupee amounts",
    "High-resolution 1024px PNG, crisp Vector SVG, and printable A4 standee",
    "Zero commission, 100% browser-based UPI URI encoding",
  ],
  faqs: [
    {
      question: "What is a dynamic UPI QR code?",
      answer:
        "A dynamic UPI QR code embeds both the recipient UPI VPA and a specific transaction amount (plus optional order reference). When scanned in Google Pay, PhonePe, or Paytm, the amount is automatically pre-filled and locked, preventing manual typos.",
    },
    {
      question: "Does ToolOut charge any commission or processing fee?",
      answer:
        "No. ToolOut is 100% free and runs directly in your browser. Payments go straight peer-to-peer between your customer’s bank and your bank via the official NPCI UPI protocol.",
    },
    {
      question: "Can this QR code be scanned with any UPI app?",
      answer:
        "Yes. It follows the standard NPCI URI format (upi://pay?pa=...&pn=...&am=...&cu=INR), supported across Google Pay, PhonePe, Paytm, BHIM, CRED, Amazon Pay, and all official Indian banking apps.",
    },
    {
      question: "Can I generate a QR code without a fixed amount?",
      answer:
        "Yes. Switch the amount toggle to Open Amount so customers can enter their own payment value after scanning.",
    },
    {
      question: "Is my UPI ID or payment data sent to any server?",
      answer:
        "Never. All QR generation, vector creation, and standee poster rendering run locally inside your browser with zero external requests.",
    },
  ],
});

export default function UpiQrLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLdScript data={jsonLd} />
      {children}
    </>
  );
}
