"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft, Download, Copy, Check, QrCode,
  Globe, Wifi, Mail, Phone, User, FileText,
  Palette, Sliders, Image as ImageIcon, Sparkles, RefreshCw
} from "lucide-react";
import QRCodeLib from "qrcode";
import AdSlot from "@/components/AdSlot";

type QrType = "url" | "text" | "wifi" | "email" | "phone" | "vcard";

export default function QrCodeGeneratorPage() {
  const [qrType, setQrType] = useState<QrType>("url");

  // Input states
  const [urlInput, setUrlInput] = useState("https://toolout.online");
  const [textInput, setTextInput] = useState("Hello from ToolOut!");
  
  // WiFi states
  const [wifiSsid, setWifiSsid] = useState("MyHomeNetwork");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiAuth, setWifiAuth] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [wifiHidden, setWifiHidden] = useState(false);

  // Email states
  const [emailTo, setEmailTo] = useState("contact@example.com");
  const [emailSubject, setEmailSubject] = useState("Inquiry");
  const [emailBody, setEmailBody] = useState("Hello, I would like to inquire about...");

  // Phone states
  const [phoneNumber, setPhoneNumber] = useState("+1234567890");

  // VCard states
  const [vcardFirst, setVcardFirst] = useState("Alex");
  const [vcardLast, setVcardLast] = useState("Morgan");
  const [vcardOrg, setVcardOrg] = useState("Acme Labs");
  const [vcardEmail, setVcardEmail] = useState("alex@example.com");
  const [vcardPhone, setVcardPhone] = useState("+1-555-0199");
  const [vcardUrl, setVcardUrl] = useState("https://example.com");

  // Style customization
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [errorCorrection, setErrorCorrection] = useState<"L" | "M" | "Q" | "H">("H");
  const [margin, setMargin] = useState(2);
  const [size, setSize] = useState(400);

  // Logo upload
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  // Canvas & preview states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [svgString, setSvgString] = useState("");
  const [copied, setCopied] = useState(false);

  // Compute final payload string based on active tab
  const getRawPayload = (): string => {
    switch (qrType) {
      case "url":
        return urlInput.trim() || "https://toolout.online";
      case "text":
        return textInput || " ";
      case "wifi":
        return `WIFI:T:${wifiAuth};S:${wifiSsid};P:${wifiPassword};H:${wifiHidden ? "true" : "false"};;`;
      case "email": {
        const params = new URLSearchParams();
        if (emailSubject) params.set("subject", emailSubject);
        if (emailBody) params.set("body", emailBody);
        const q = params.toString();
        return `mailto:${emailTo}${q ? `?${q}` : ""}`;
      }
      case "phone":
        return `tel:${phoneNumber.replace(/\s+/g, "")}`;
      case "vcard":
        return [
          "BEGIN:VCARD",
          "VERSION:3.0",
          `N:${vcardLast};${vcardFirst};;;`,
          `FN:${vcardFirst} ${vcardLast}`.trim(),
          vcardOrg ? `ORG:${vcardOrg}` : "",
          vcardEmail ? `EMAIL:${vcardEmail}` : "",
          vcardPhone ? `TEL:${vcardPhone}` : "",
          vcardUrl ? `URL:${vcardUrl}` : "",
          "END:VCARD",
        ]
          .filter(Boolean)
          .join("\n");
      default:
        return "https://toolout.online";
    }
  };

  // Render QR Code onto Canvas & generate SVG
  useEffect(() => {
    const rawPayload = getRawPayload();
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Use H error correction automatically when a logo is embedded for reliability
    const ecLevel = logoUrl ? "H" : errorCorrection;

    QRCodeLib.toCanvas(
      canvas,
      rawPayload,
      {
        width: size,
        margin: margin,
        color: {
          dark: fgColor,
          light: bgColor,
        },
        errorCorrectionLevel: ecLevel,
      },
      (err) => {
        if (err) {
          console.error("QR Code generation error:", err);
          return;
        }

        // Overlay Logo if exists
        if (logoUrl) {
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            const logoSize = Math.floor(size * 0.22);
            const x = (size - logoSize) / 2;
            const y = (size - logoSize) / 2;
            const pad = 6;

            // Draw clean background pill/badge for logo
            ctx.fillStyle = bgColor;
            ctx.beginPath();
            ctx.roundRect(x - pad, y - pad, logoSize + pad * 2, logoSize + pad * 2, 8);
            ctx.fill();

            // Draw logo image
            ctx.drawImage(img, x, y, logoSize, logoSize);
          };
          img.src = logoUrl;
        }
      }
    );

    // Also generate SVG for vector download
    QRCodeLib.toString(
      rawPayload,
      {
        type: "svg",
        width: size,
        margin: margin,
        color: {
          dark: fgColor,
          light: bgColor,
        },
        errorCorrectionLevel: ecLevel,
      },
      (err, string) => {
        if (!err && string) {
          setSvgString(string);
        }
      }
    );
  }, [
    qrType,
    urlInput,
    textInput,
    wifiSsid,
    wifiPassword,
    wifiAuth,
    wifiHidden,
    emailTo,
    emailSubject,
    emailBody,
    phoneNumber,
    vcardFirst,
    vcardLast,
    vcardOrg,
    vcardEmail,
    vcardPhone,
    vcardUrl,
    fgColor,
    bgColor,
    errorCorrection,
    margin,
    size,
    logoUrl,
  ]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `toolout-qrcode-${Date.now()}.png`;
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!svgString) return;
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toolout-qrcode-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (blob && navigator.clipboard) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": blob }),
          ]);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // fallback
        }
      }
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setLogoUrl(String(event.target?.result || ""));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <AdSlot id="toolout-qr-top" format="horizontal" />

      {/* Breadcrumbs */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Custom QR Code Studio</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-cyan-500/10 text-cyan-400 text-xs font-medium mb-3 border border-cyan-500/20">
          <QrCode className="w-3.5 h-3.5" />
          <span>High-Resolution Vector QR Generator</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Custom QR Code Studio & Vector Maker
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Generate custom colored QR codes for websites, Wi-Fi keys, vCards, and emails.
          Upload your company logo and download crisp vector SVG or high-res PNG with 0 server uploads.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Left Column: Types & Config Controls */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* QR Type Selector Tabs */}
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-2 flex flex-wrap gap-1.5">
            {[
              { id: "url", label: "Website URL", icon: Globe },
              { id: "wifi", label: "Wi-Fi Key", icon: Wifi },
              { id: "text", label: "Plain Text", icon: FileText },
              { id: "vcard", label: "vCard Contact", icon: User },
              { id: "email", label: "Email Link", icon: Mail },
              { id: "phone", label: "Phone Call", icon: Phone },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = qrType === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setQrType(tab.id as QrType)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                    isActive
                      ? "bg-cyan-500 text-black shadow-sm font-semibold"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Payload Forms */}
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5">
            {qrType === "url" && (
              <div className="space-y-3">
                <label className="text-xs font-semibold text-zinc-300 block">Target Web URL</label>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://yourwebsite.com/product"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500"
                />
                <p className="text-[11px] text-zinc-500">Scan opens browser automatically to destination link.</p>
              </div>
            )}

            {qrType === "wifi" && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Wi-Fi Network SSID</label>
                  <input
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    placeholder="Home or Office Network"
                    className="w-full px-3.5 py-2 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Security / Encryption</label>
                    <select
                      value={wifiAuth}
                      onChange={(e) => setWifiAuth(e.target.value as any)}
                      className="w-full px-3.5 py-2 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500"
                    >
                      <option value="WPA">WPA / WPA2 / WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">None (Open Network)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Wi-Fi Password</label>
                    <input
                      type="password"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      placeholder="Password"
                      disabled={wifiAuth === "nopass"}
                      className="w-full px-3.5 py-2 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500 disabled:opacity-30"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-400">
                  <input
                    type="checkbox"
                    checked={wifiHidden}
                    onChange={(e) => setWifiHidden(e.target.checked)}
                    className="rounded border-white/20 bg-zinc-950 text-cyan-500 focus:ring-0"
                  />
                  <span>This is a hidden network (SSID not broadcasted)</span>
                </label>
              </div>
            )}

            {qrType === "text" && (
              <div className="space-y-3">
                <label className="text-xs font-semibold text-zinc-300 block">Plain Text Content</label>
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  rows={4}
                  placeholder="Type any message, serial number, or raw data..."
                  className="w-full p-3 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}

            {qrType === "vcard" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">First Name</label>
                    <input
                      type="text"
                      value={vcardFirst}
                      onChange={(e) => setVcardFirst(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Last Name</label>
                    <input
                      type="text"
                      value={vcardLast}
                      onChange={(e) => setVcardLast(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Company / Org</label>
                    <input
                      type="text"
                      value={vcardOrg}
                      onChange={(e) => setVcardOrg(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Phone</label>
                    <input
                      type="tel"
                      value={vcardPhone}
                      onChange={(e) => setVcardPhone(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Email</label>
                    <input
                      type="email"
                      value={vcardEmail}
                      onChange={(e) => setVcardEmail(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Website URL</label>
                    <input
                      type="url"
                      value={vcardUrl}
                      onChange={(e) => setVcardUrl(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {qrType === "email" && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Recipient Email</label>
                  <input
                    type="email"
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Email Subject</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Pre-filled Body</label>
                  <textarea
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    rows={2}
                    className="w-full px-3.5 py-2 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            )}

            {qrType === "phone" && (
              <div className="space-y-3">
                <label className="text-xs font-semibold text-zinc-300 block">Phone Number (with country code)</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+1 (555) 012-3456"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950/80 border border-white/10 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}
          </div>

          {/* Style & Appearance Controls */}
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Palette className="w-4 h-4 text-cyan-400" />
              <span>Colors & Custom Branding</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">QR Dots (Color)</label>
                <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-lg border border-white/10">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="w-7 h-7 rounded border-none cursor-pointer bg-transparent"
                  />
                  <span className="text-xs font-mono text-zinc-300 uppercase">{fgColor}</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Background</label>
                <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-lg border border-white/10">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-7 h-7 rounded border-none cursor-pointer bg-transparent"
                  />
                  <span className="text-xs font-mono text-zinc-300 uppercase">{bgColor}</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Margin Padding</label>
                <select
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-200 text-xs focus:outline-none"
                >
                  <option value="0">None (0)</option>
                  <option value="1">Compact (1)</option>
                  <option value="2">Standard (2)</option>
                  <option value="4">Wide (4)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Error Correction</label>
                <select
                  value={errorCorrection}
                  onChange={(e) => setErrorCorrection(e.target.value as any)}
                  disabled={Boolean(logoUrl)}
                  className="w-full px-2.5 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-200 text-xs focus:outline-none disabled:opacity-50"
                >
                  <option value="L">L (7% recovery)</option>
                  <option value="M">M (15% recovery)</option>
                  <option value="Q">Q (25% recovery)</option>
                  <option value="H">H (30% best for logo)</option>
                </select>
              </div>
            </div>

            {/* Logo Upload Box */}
            <div className="pt-2 border-t border-white/5">
              <label className="text-[11px] text-zinc-400 block mb-2">Embed Center Logo / Icon (Optional)</label>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 text-xs flex items-center gap-2 border border-white/10 transition">
                  <ImageIcon className="w-4 h-4 text-cyan-400" />
                  <span>{logoUrl ? "Replace Logo" : "Upload Logo Image"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {logoUrl && (
                  <button
                    onClick={() => setLogoUrl(null)}
                    className="text-xs text-rose-400 hover:text-rose-300 underline"
                  >
                    Remove Logo
                  </button>
                )}
                <span className="text-[11px] text-zinc-500">Auto-sets highest error correction (H)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live QR Visualizer & Download Card */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="sticky top-6 w-full max-w-sm bg-zinc-900/80 border border-white/10 rounded-2xl p-6 flex flex-col items-center shadow-xl">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
              Real-Time Vector Preview
            </span>

            {/* QR Canvas Display */}
            <div
              className="p-4 rounded-xl border border-white/10 flex items-center justify-center transition"
              style={{ backgroundColor: bgColor }}
            >
              <canvas
                ref={canvasRef}
                className="max-w-[240px] max-h-[240px] object-contain rounded-md"
              />
            </div>

            {/* Download & Copy Buttons */}
            <div className="w-full mt-6 space-y-2.5">
              <button
                onClick={handleDownloadPng}
                className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition"
              >
                <Download className="w-4 h-4" />
                <span>Download High-Res PNG</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleDownloadSvg}
                  className="w-full py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 text-xs flex items-center justify-center gap-1.5 border border-white/10 transition"
                  title="Download scalable vector graphic"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download SVG</span>
                </button>

                <button
                  onClick={handleCopyPng}
                  className="w-full py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 text-xs flex items-center justify-center gap-1.5 border border-white/10 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied Image!" : "Copy PNG"}</span>
                </button>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 w-full text-center">
              <p className="text-[11px] text-zinc-500">
                100% Vector Math • Never expires • Zero redirects
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SEO FAQ Section */}
      <div className="border-t border-white/10 pt-10 mt-10">
        <h2 className="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">Do QR codes generated on ToolOut ever expire?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              No. ToolOut creates static QR codes where the destination URL or information is directly encoded into the matrix. There are no intermediary redirection servers, tracking links, or trial periods. Your QR codes remain active forever.
            </p>
          </div>
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">Will the QR code scan if I add a company logo?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Yes. When a logo is uploaded, ToolOut automatically switches the Error Correction Level to 'H' (High), allowing up to 30% of the code to be covered while remaining fully readable by any smartphone camera.
            </p>
          </div>
        </div>
      </div>

      <AdSlot id="toolout-qr-bottom" format="horizontal" />
    </div>
  );
}
