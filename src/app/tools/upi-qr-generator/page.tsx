"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import {
  IndianRupee, QrCode, Copy, Check, Download, RefreshCw,
  Smartphone, ShieldCheck, Share2, Sparkles, Printer,
  Store, CheckCircle2, AlertCircle, ArrowUpRight, ArrowRight, ArrowLeft, HelpCircle
} from "lucide-react";
import QRCodeLib from "qrcode";
import ToolPageWrapper, {
  type ToolStep,
  type ToolFeature,
  type ToolFaq,
  type RelatedTool
} from "@/components/ToolPageWrapper";
import IndiaFlag from "@/components/IndiaFlag";

const POPULAR_HANDLES = [
  "@okaxis",
  "@okhdfcbank",
  "@oksbi",
  "@paytm",
  "@ybl",
  "@ibl",
  "@apl",
  "@upi"
];

const PRESET_AMOUNTS = [50, 100, 250, 500, 1000, 2000, 5000];

const SUPPORTED_APPS = [
  { name: "Google Pay", color: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-800/60" },
  { name: "PhonePe", color: "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-800/60" },
  { name: "Paytm", color: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border-sky-200 dark:border-sky-800/60" },
  { name: "BHIM", color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60" },
  { name: "CRED", color: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800/60" },
];

export default function UpiQrGeneratorPage() {
  // Input states
  const [upiId, setUpiId] = useState("apexstore@okhdfcbank");
  const [payeeName, setPayeeName] = useState("Apex Store");
  const [isFixedAmount, setIsFixedAmount] = useState(true);
  const [amount, setAmount] = useState("250");
  const [note, setNote] = useState("Order Payment");
  const [refId, setRefId] = useState(() => `TXN${Math.floor(100000 + Math.random() * 900000)}`);

  // UI & feedback states
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [svgString, setSvgString] = useState("");
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      setCanShare(true);
    }
  }, []);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Validation
  const isValidUpi = useMemo(() => {
    if (!upiId.trim()) return false;
    const parts = upiId.trim().split("@");
    return parts.length === 2 && parts[0].length >= 2 && parts[1].length >= 2;
  }, [upiId]);

  // Compute official NPCI UPI Deep Link URI
  const upiUri = useMemo(() => {
    const trimmedUpi = upiId.trim();
    if (!trimmedUpi) return "";

    const params = new URLSearchParams();
    params.set("pa", trimmedUpi);

    if (payeeName.trim()) {
      params.set("pn", payeeName.trim());
    }

    if (isFixedAmount && amount && Number(amount) > 0) {
      params.set("am", Number(amount).toFixed(2));
    }

    params.set("cu", "INR");

    if (note.trim()) {
      params.set("tn", note.trim());
    }

    if (refId.trim()) {
      params.set("tr", refId.trim());
    }

    return `upi://pay?${params.toString()}`;
  }, [upiId, payeeName, isFixedAmount, amount, note, refId]);

  // Handle Bank Handle quick clicks
  const handleBankHandleClick = (handle: string) => {
    if (!upiId) {
      setUpiId(`username${handle}`);
      return;
    }
    if (upiId.includes("@")) {
      const prefix = upiId.split("@")[0] || "username";
      setUpiId(`${prefix}${handle}`);
    } else {
      setUpiId(`${upiId}${handle}`);
    }
  };

  // Add preset amount
  const handleAddAmount = (addVal: number) => {
    setIsFixedAmount(true);
    const curr = Number(amount) || 0;
    setAmount(String(curr + addVal));
  };

  const handleSetPresetAmount = (val: number) => {
    setIsFixedAmount(true);
    setAmount(String(val));
  };

  // Regenerate Ref ID
  const handleRegenerateRef = () => {
    setRefId(`TXN${Math.floor(100000 + Math.random() * 900000)}`);
  };

  // Render QR Code onto Canvas & generate SVG
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!upiUri) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      setSvgString("");
      return;
    }

    setIsGenerating(true);

    QRCodeLib.toCanvas(
      canvas,
      upiUri,
      {
        width: 320,
        margin: 2,
        color: {
          dark: "#090d16",
          light: "#ffffff",
        },
        errorCorrectionLevel: "H",
      },
      (err) => {
        setIsGenerating(false);
        if (err) {
          console.error("UPI QR Code generation error:", err);
        }
      }
    );

    QRCodeLib.toString(
      upiUri,
      {
        type: "svg",
        width: 320,
        margin: 2,
        color: {
          dark: "#090d16",
          light: "#ffffff",
        },
        errorCorrectionLevel: "H",
      },
      (err, svg) => {
        if (!err && svg) {
          setSvgString(svg);
        }
      }
    );
  }, [upiUri]);

  // Copy Deep Link
  const handleCopyLink = async () => {
    if (!upiUri) return;
    try {
      await navigator.clipboard.writeText(upiUri);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };


  // Copy UPI ID
  const handleCopyUpiId = async () => {
    if (!upiId) return;
    try {
      await navigator.clipboard.writeText(upiId.trim());
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  // Download Raw QR Code (PNG)
  const handleDownloadRawQr = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    const sanitizedUpi = (upiId.split("@")[0] || "upi").replace(/[^a-zA-Z0-9]/g, "_");
    link.download = `UPI-QR-${sanitizedUpi}-${amount || "open"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Download Vector SVG
  const handleDownloadSvg = () => {
    if (!svgString) return;
    const blob = new Blob([svgString], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const sanitizedUpi = (upiId.split("@")[0] || "upi").replace(/[^a-zA-Z0-9]/g, "_");
    link.download = `UPI-QR-${sanitizedUpi}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Native Web Share
  const handleShare = async () => {
    if (!upiUri) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `UPI Payment - ${payeeName || "Merchant"}`,
          text: `Pay ${isFixedAmount && amount ? `₹${amount}` : "via UPI"} to ${payeeName || upiId} using Google Pay, PhonePe, or Paytm:`,
          url: upiUri,
        });
      } catch {
        // User cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  // Download Branded Merchant Standee Poster (PNG)
  const handleDownloadStandee = () => {
    const qrCanvas = canvasRef.current;
    if (!qrCanvas) return;

    // Create high-res offscreen canvas for poster (600 x 850 px)
    const card = document.createElement("canvas");
    const width = 600;
    const height = 850;
    card.width = width;
    card.height = height;
    const ctx = card.getContext("2d");
    if (!ctx) return;

    // Card background
    ctx.fillStyle = "#ffffff";
    ctx.roundRect(0, 0, width, height, 24);
    ctx.fill();

    // Top Header Banner (Deep Navy Gradient)
    const grad = ctx.createLinearGradient(0, 0, width, 140);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(1, "#1e293b");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(0, 0, width, 150, [24, 24, 0, 0]);
    ctx.fill();

    // Saffron & Green Accent Lines (Indian tricolor accent)
    ctx.fillStyle = "#f97316";
    ctx.fillRect(0, 144, width, 3);
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(0, 147, width, 3);

    // Header Title
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SCAN & PAY WITH ANY UPI APP", width / 2, 60);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 15px sans-serif";
    ctx.fillText("GPay  •  PhonePe  •  Paytm  •  BHIM  •  CRED", width / 2, 98);

    // Draw QR Code
    const qrSize = 340;
    const qrX = (width - qrSize) / 2;
    const qrY = 190;

    // QR Border Card
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(qrX - 16, qrY - 16, qrSize + 32, qrSize + 32, 16);
    ctx.fill();
    ctx.stroke();

    ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

    // Payee Name & Amount
    const textStartY = qrY + qrSize + 55;

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(payeeName.trim() || "Merchant Store", width / 2, textStartY);

    ctx.fillStyle = "#475569";
    ctx.font = "500 17px sans-serif";
    ctx.fillText(`UPI ID: ${upiId.trim()}`, width / 2, textStartY + 30);

    // Amount Pill
    if (isFixedAmount && Number(amount) > 0) {
      const amtPillY = textStartY + 60;
      const amtStr = `₹ ${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

      ctx.fillStyle = "#ecfdf5";
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect((width - 240) / 2, amtPillY, 240, 48, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#047857";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(amtStr, width / 2, amtPillY + 32);
    }

    // Footer
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 13px sans-serif";
    ctx.fillText("BHIM UPI • Powered by NPCI", width / 2, height - 30);

    // Trigger Download
    const link = document.createElement("a");
    const sanitizedUpi = (upiId.split("@")[0] || "upi").replace(/[^a-zA-Z0-9]/g, "_");
    link.download = `UPI-Merchant-Standee-${sanitizedUpi}.png`;
    link.href = card.toDataURL("image/png");
    link.click();
  };

  // Trigger Print
  const handlePrint = () => {
    window.print();
  };

  // Educational & SEO sections
  const steps: ToolStep[] = [
    {
      step: 1,
      title: "Enter UPI & Payee Details",
      desc: "Provide your Virtual Payment Address (e.g. yourname@okhdfcbank) and friendly merchant/receiver name."
    },
    {
      step: 2,
      title: "Set Dynamic or Open Amount",
      desc: "Input the exact rupee amount for instant billing, or allow customers to enter their own amount upon scanning."
    },
    {
      step: 3,
      title: "Download or Share Instantly",
      desc: "Download high-resolution PNG/SVG, print a counter standee, or copy the direct mobile payment intent link."
    }
  ];

  const features: ToolFeature[] = [
    {
      icon: IndianRupee,
      title: "Dynamic Rupee Amount",
      desc: "Locks the payment amount so customers don't have to type it manually, avoiding human errors and speeding up transactions."
    },
    {
      icon: Smartphone,
      title: "Universal App Support",
      desc: "Adheres strictly to the NPCI UPI URI standard. Fully compatible with Google Pay, PhonePe, Paytm, BHIM, CRED, and all banking apps."
    },
    {
      icon: ShieldCheck,
      title: "100% Private & In-Browser",
      desc: "Zero tracking, zero server logging, and 0% commission. Payments flow directly peer-to-peer into your own bank account."
    },
    {
      icon: Printer,
      title: "Printable Merchant Standee",
      desc: "Instantly generate and download a professional merchant counter standee ready for desktop printing or poster export."
    },
    {
      icon: Share2,
      title: "Mobile Deep Link (One-Tap Pay)",
      desc: "Includes native upi:// deep links that automatically launch installed UPI apps when clicked on smartphones."
    },
    {
      icon: Sparkles,
      title: "Quick Bank Handles",
      desc: "One-click shortcuts for popular banking handles (@okaxis, @okhdfcbank, @oksbi, @paytm, @ybl) for swift entry."
    }
  ];

  const faqs: ToolFaq[] = [
    {
      q: "What is a dynamic UPI QR code?",
      a: "A dynamic UPI QR code embeds both the recipient's UPI VPA and a specific transaction amount (and optional order note). When a customer scans it using Google Pay, PhonePe, or Paytm, the amount is automatically pre-filled and locked, preventing incorrect manual entry."
    },
    {
      q: "Does ToolOut charge any commission or processing fee?",
      a: "No. ToolOut is 100% free and client-side. The money flows directly between the customer's bank account and your bank account via the NPCI UPI payment rail. ToolOut never touches your funds."
    },
    {
      q: "Can this QR code be scanned with any UPI app?",
      a: "Yes. It follows the standard NPCI specification (`upi://pay?pa=...&pn=...&am=...&cu=INR`). Any valid UPI app including Google Pay, PhonePe, Paytm, BHIM, CRED, Amazon Pay, and official bank apps can scan it."
    },
    {
      q: "How does the 'Pay via UPI App' mobile button work?",
      a: "When accessed on a mobile phone (Android or iOS), tapping the 'Pay via UPI App' button triggers a native intent. The phone prompts the user to select their installed UPI app (such as GPay or PhonePe) with the recipient and amount already populated."
    },
    {
      q: "Can I generate a QR code without a fixed amount?",
      a: "Yes. Simply switch the toggle to 'Open Amount'. The generated QR code will only include your UPI ID and payee name, allowing the payer to enter whatever amount they choose upon scanning."
    },
    {
      q: "Is my financial or UPI information stored on your servers?",
      a: "No. The entire QR code rendering and image generation happen locally in your web browser. Nothing is sent to, stored on, or logged by any remote server."
    }
  ];

  const relatedTools: RelatedTool[] = [
    {
      title: "Invoice Generator",
      desc: "Create professional itemized PDF invoices and receipts with automated tax calculations.",
      path: "/tools/invoice-generator",
      badge: "Featured"
    },
    {
      title: "QR Code Studio",
      desc: "Create custom branded QR codes for URLs, Wi-Fi networks, vCards, and plain text.",
      path: "/tools/qr-code-generator",
      badge: "Trending"
    },
    {
      title: "Word Counter",
      desc: "Accurately count words, characters, reading time, and keyword density.",
      path: "/tools/word-counter"
    }
  ];

  return (
    <ToolPageWrapper
      toolName="Dynamic UPI QR Code Generator"
      categoryName="Business"
      categorySlug="business-finance"
      tagline="Instant Scannable UPI Payment QR with Custom Amounts"
      description="Create NPCI-compliant dynamic UPI QR codes with custom amounts, payee names, and transaction notes. Compatible with Google Pay, PhonePe, Paytm, BHIM, and CRED."
      privacyNote="100% Client-Side. Your UPI ID, payment details, and generated QR codes remain completely private in your browser."
      steps={steps}
      features={features}
      relatedTools={relatedTools}
      faqs={faqs}
    >
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 15mm 20mm;
          }
          html, body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
          }
          header, footer, nav, aside, button, .site-header, .site-footer, .no-print {
            display: none !important;
          }
          main, .tool-screen, .tool-workspace, .tool-workspace__content, .upi-preview-col {
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            background: transparent !important;
            box-shadow: none !important;
          }
          #upi-standee-card {
            display: block !important;
            visibility: visible !important;
            width: 100% !important;
            max-width: 140mm !important;
            margin: 20mm auto !important;
            box-shadow: none !important;
            border: 2px solid #0f172a !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #upi-standee-card * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

            {/* Mobile Segmented Tab Switcher (Visible on mobile/tablet screens < 1024px) */}
      <div className="lg:hidden no-print mb-4 sticky top-16 z-20 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/60 shadow-lg">
        <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl transition-all ${
              mobileTab === "edit"
                ? "bg-sky-600 text-white shadow-sm font-bold"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <Store className="h-4 w-4" />
            <span>1. Details & Amount</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl transition-all ${
              mobileTab === "preview"
                ? "bg-sky-600 text-white shadow-sm font-bold"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <QrCode className="h-4 w-4" />
            <span>2. QR & Pay</span>
            {isFixedAmount && amount && Number(amount) > 0 ? (
              <span className="ml-1 rounded-full bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 text-[10px] font-mono border border-emerald-400/30">
                ₹{Number(amount).toLocaleString("en-IN")}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start pb-20 lg:pb-0">

        {/* Left Column: Form & Configuration (7 cols on desktop, responsive tab on mobile) */}
        <div className={`no-print lg:col-span-7 space-y-5 ${mobileTab === "preview" ? "hidden lg:block" : "block"}`}>

          {/* Main Card: Configuration */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4 sm:mb-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300 shrink-0">
                  <Store className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Payee & Amount Details</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Configure your dynamic payment parameters</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUpiId("apexstore@okhdfcbank");
                  setPayeeName("Apex Store");
                  setIsFixedAmount(true);
                  setAmount("250");
                  setNote("Order Payment");
                  handleRegenerateRef();
                }}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Reset to sample values"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-4 sm:space-y-5">
              {/* UPI ID (VPA) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="upiId" className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    UPI ID / VPA <span className="text-rose-500">*</span>
                  </label>
                  {isValidUpi ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> Valid format
                    </span>
                  ) : upiId.trim() ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                      <AlertCircle className="h-3 w-3" /> Needs @handle
                    </span>
                  ) : null}
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 font-semibold text-sm">
                    @
                  </span>
                  <input
                    id="upiId"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value.toLowerCase().trim())}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="e.g. yourname@okaxis, store@paytm"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 pl-9 pr-4 py-3 sm:py-2.5 text-base sm:text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all font-mono"
                  />
                </div>

                {/* Popular Bank Handles (Swipe horizontally on phones) */}
                <div className="mt-2.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Quick Handles <span className="text-[10px] sm:hidden">(Swipe)</span>:
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5 scrollbar-none sm:flex-wrap">
                    {POPULAR_HANDLES.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => handleBankHandleClick(h)}
                        className="shrink-0 min-h-[32px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/70 px-2.5 py-1 text-xs font-mono text-slate-600 dark:text-slate-300 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700 dark:hover:bg-slate-800 dark:hover:text-sky-300 active:scale-95 transition-all"
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Payee / Business Name */}
              <div>
                <label htmlFor="payeeName" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Payee / Merchant Name
                </label>
                <input
                  id="payeeName"
                  type="text"
                  value={payeeName}
                  onChange={(e) => setPayeeName(e.target.value)}
                  placeholder="e.g. Apex Store or Rahul Sharma"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
                />
              </div>

              {/* Amount Mode Switch */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Payment Amount
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setIsFixedAmount(true)}
                      className={`px-3 py-1.5 sm:py-1 rounded-md font-medium transition-all ${
                        isFixedAmount
                          ? "bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-300 shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      Dynamic Amount
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFixedAmount(false)}
                      className={`px-3 py-1.5 sm:py-1 rounded-md font-medium transition-all ${
                        !isFixedAmount
                          ? "bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-300 shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      Open Amount
                    </button>
                  </div>
                </div>

                {isFixedAmount ? (
                  <div className="space-y-3">
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500 dark:text-slate-400 font-semibold text-lg">
                        ₹
                      </span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min="1"
                        step="any"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 pl-8 pr-4 py-3 sm:py-2.5 text-xl sm:text-lg font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all font-mono"
                      />
                    </div>

                    {/* Quick Amount Chips (Horizontally scrollable for touch) */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                        <span>Preset Amounts <span className="sm:hidden">(Swipe)</span>:</span>
                        {amount && Number(amount) > 0 && (
                          <button
                            type="button"
                            onClick={() => setAmount("")}
                            className="text-rose-500 hover:underline font-semibold"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5 scrollbar-none sm:flex-wrap">
                        {PRESET_AMOUNTS.map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => handleSetPresetAmount(val)}
                            className={`shrink-0 min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold active:scale-95 transition-all ${
                              Number(amount) === val
                                ? "border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-400"
                                : "border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                            }`}
                          >
                            ₹{val.toLocaleString("en-IN")}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleAddAmount(100)}
                          className="shrink-0 min-h-[36px] rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white active:scale-95 transition-colors"
                        >
                          +₹100
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddAmount(500)}
                          className="shrink-0 min-h-[36px] rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white active:scale-95 transition-colors"
                        >
                          +₹500
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3.5 text-xs text-slate-600 dark:text-slate-400">
                    <p className="font-medium text-slate-900 dark:text-white mb-0.5">Open Amount Mode Active</p>
                    The payer will enter their desired amount directly on Google Pay, PhonePe, or Paytm upon scanning.
                  </div>
                )}
              </div>

              {/* Note & Reference ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label htmlFor="note" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Transaction Note
                  </label>
                  <input
                    id="note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Dinner, Inv #104"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="refId" className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Ref / Order ID
                    </label>
                    <button
                      type="button"
                      onClick={handleRegenerateRef}
                      className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline min-h-[30px] flex items-center"
                    >
                      Regenerate
                    </button>
                  </div>
                  <input
                    id="refId"
                    type="text"
                    value={refId}
                    onChange={(e) => setRefId(e.target.value)}
                    placeholder="e.g. TXN981240"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Mobile CTA: Jump directly to QR Preview */}
              <div className="lg:hidden pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setMobileTab("preview");
                    window.scrollTo({ top: 120, behavior: "smooth" });
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold text-sm shadow-md active:scale-[0.98] transition-all"
                >
                  <QrCode className="h-4 w-4" />
                  <span>
                    View QR Code & Download {isFixedAmount && amount ? `(₹${amount})` : ""}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

            </div>
          </div>

          {/* Direct Mobile Pay Card */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50/50 dark:border-emerald-500/20 dark:bg-emerald-950/20 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
                  <Smartphone className="h-4 w-4" /> One-Tap Mobile Intent
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Open this link on your smartphone or send it to customers to launch Google Pay, PhonePe, or Paytm automatically.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={upiUri || "#"}
                className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 sm:py-2.5 text-sm font-semibold shadow-xs active:scale-95 transition-all flex-1 sm:flex-initial ${
                  !isValidUpi ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <Smartphone className="h-4 w-4" />
                <span>Pay via UPI App</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              {canShare && (
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={!isValidUpi}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-white dark:bg-slate-900 px-4 py-3 sm:py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800 active:scale-95 shadow-xs transition-all disabled:opacity-50"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyLink}
                disabled={!isValidUpi}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 sm:py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 shadow-xs transition-all disabled:opacity-50"
              >
                {copiedLink ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-slate-500" />}
                <span>{copiedLink ? "Link Copied!" : "Copy Link"}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Live Standee / QR Preview & Actions (5 cols on desktop, responsive tab on mobile) */}
        <div className={`lg:col-span-5 space-y-5 upi-preview-col lg:sticky lg:top-24 ${mobileTab === "edit" ? "hidden lg:block" : "block"}`}>

          {/* Mobile Back-to-Edit Bar (Visible only on mobile/tablet when on preview tab) */}
          <div className="lg:hidden no-print flex items-center justify-between bg-slate-100 dark:bg-slate-800/80 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/60 mb-2">
            <button
              type="button"
              onClick={() => {
                setMobileTab("edit");
                window.scrollTo({ top: 120, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 active:scale-95 transition-transform"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Edit Details & Amount</span>
            </button>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
              {upiId || "yourname@bank"}
            </span>
          </div>

          {/* Merchant Counter Standee Card (Printable) */}
          <div id="upi-standee-card" className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md overflow-hidden text-center transition-all max-w-[340px] sm:max-w-[380px] lg:max-w-none mx-auto w-full">

            {/* Indian Flag Accent Bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-white to-emerald-600" />

            {/* Standee Header */}
            <div className="bg-slate-950 px-4 sm:px-5 pt-4 sm:pt-5 pb-3 sm:pb-4 text-white">
              <div className="flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] font-bold tracking-widest text-amber-400 uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                BHIM UPI Instant Payment
              </div>
              <h2 className="mt-1 text-sm sm:text-base font-bold tracking-tight text-white">
                SCAN & PAY WITH ANY UPI APP
              </h2>

              {/* Supported App Badges */}
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                {SUPPORTED_APPS.map((app) => (
                  <span
                    key={app.name}
                    className={`rounded-md border px-2 py-0.5 text-[9px] sm:text-[10px] font-bold ${app.color}`}
                  >
                    {app.name}
                  </span>
                ))}
              </div>
            </div>

            {/* QR Code Container */}
            <div className="p-4 sm:p-6 bg-slate-50/50 dark:bg-slate-950/40">
              <div className="mx-auto flex flex-col items-center justify-center">
                <div className="relative rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white p-3 sm:p-3.5 shadow-sm max-w-[210px] sm:max-w-[260px] w-full aspect-square flex items-center justify-center">
                  {isValidUpi ? (
                    <canvas
                      ref={canvasRef}
                      className="rounded-lg w-full h-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full h-full text-slate-400 p-4">
                      <QrCode className="h-12 w-12 sm:h-16 sm:w-16 mb-2 stroke-[1.5] text-slate-300 dark:text-slate-600" />
                      <p className="text-xs text-center font-medium">
                        Enter a valid UPI ID (e.g. name@bank) to generate your scannable QR code.
                      </p>
                    </div>
                  )}

                  {isGenerating && (
                    <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs flex items-center justify-center rounded-xl">
                      <RefreshCw className="h-6 w-6 animate-spin text-sky-600" />
                    </div>
                  )}
                </div>

                {/* Amount Display */}
                <div className="mt-4 sm:mt-5 w-full">
                  {isFixedAmount && Number(amount) > 0 ? (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/60 px-3.5 sm:px-4 py-1 text-emerald-800 dark:text-emerald-300">
                      <span className="text-[11px] uppercase tracking-wider font-semibold">Amount:</span>
                      <span className="text-base sm:text-lg font-bold font-mono">
                        ₹ {Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ) : (
                    <span className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Payer enters amount upon scanning
                    </span>
                  )}
                </div>

                {/* Payee Info */}
                <div className="mt-2.5 sm:mt-3 text-center">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {payeeName.trim() || "Merchant Store"}
                  </p>

                  <div className="mt-1 flex items-center justify-center gap-1.5">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {upiId || "yourname@bank"}
                    </span>
                    {isValidUpi && (
                      <button
                        type="button"
                        onClick={handleCopyUpiId}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                        title="Copy UPI ID"
                      >
                        {copiedUpi ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      </button>
                    )}
                  </div>

                  {note.trim() && (
                    <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500 italic">
                      Note: {note}
                    </p>
                  )}
                </div>

              </div>
            </div>

            {/* Standee Footer */}
            <div className="border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 sm:py-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Ref: <strong className="font-mono text-slate-700 dark:text-slate-300">{refId}</strong></span>
              <span className="font-semibold text-slate-600 dark:text-slate-400">BHIM UPI • NPCI</span>
            </div>

          </div>

          {/* Action Buttons: Downloads & Print */}
          <div className="no-print space-y-2.5 max-w-[340px] sm:max-w-[380px] lg:max-w-none mx-auto w-full">
            <button
              type="button"
              onClick={handleDownloadStandee}
              disabled={!isValidUpi}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white px-4 py-3 sm:py-3 text-sm font-semibold shadow-xs transition-all disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Download Standee Poster (PNG)</span>
            </button>

            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={handleDownloadRawQr}
                disabled={!isValidUpi}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 shadow-xs transition-all disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Raw QR (PNG)</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSvg}
                disabled={!isValidUpi || !svgString}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 shadow-xs transition-all disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Vector (SVG)</span>
              </button>
            </div>

            {canShare && (
              <button
                type="button"
                onClick={handleShare}
                disabled={!isValidUpi}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 px-4 py-2.5 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-950/70 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share Payment Link via WhatsApp / UPI</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              disabled={!isValidUpi}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" />
              <span>Print Merchant Standee (A4)</span>
            </button>
          </div>

          {/* Live UPI URI Payload Preview */}
          {isValidUpi && (
            <div className="no-print rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 sm:p-3.5 max-w-[340px] sm:max-w-[380px] lg:max-w-none mx-auto w-full">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Encoded UPI URI
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 p-1"
                >
                  {copiedLink ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedLink ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p className="font-mono text-xs text-slate-600 dark:text-slate-400 break-all bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800 select-all">
                {upiUri}
              </p>
            </div>
          )}

        </div>

      </div>

      {/* Floating Bottom Sticky Bar on Mobile (Fixed at bottom on mobile screens) */}
      <div className="lg:hidden no-print fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-4 py-2.5 shadow-2xl">
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              {payeeName.trim() || upiId || "Merchant"}
            </div>
            <div className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {isFixedAmount && amount && Number(amount) > 0
                ? `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
                : "Open Amount"}
            </div>
          </div>

          {mobileTab === "edit" ? (
            <button
              type="button"
              onClick={() => {
                setMobileTab("preview");
                window.scrollTo({ top: 120, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-95 text-white text-xs font-bold shadow-sm transition-all"
            >
              <span>View QR</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {canShare && (
                <button
                  type="button"
                  onClick={handleShare}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 active:scale-95 transition-all"
                  title="Share UPI Link"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadStandee}
                disabled={!isValidUpi}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-95 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Save Poster</span>
              </button>
            </div>
          )}
        </div>
      </div>
</ToolPageWrapper>
  );
}
