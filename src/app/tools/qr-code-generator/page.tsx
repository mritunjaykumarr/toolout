'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Download,
  Copy,
  Check,
  Globe,
  Wifi,
  Mail,
  Phone,
  User,
  FileText,
  Palette,
  Image as ImageIcon,
  ShieldCheck,
} from 'lucide-react';
import QRCodeLib from 'qrcode';
import { ToolShell, FieldGroup, Input, Select } from '@/components/tool-shell';

type QrType = 'url' | 'text' | 'wifi' | 'email' | 'phone' | 'vcard';

const QR_TABS: { id: QrType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'url', label: 'Website URL', icon: Globe },
  { id: 'wifi', label: 'Wi-Fi Key', icon: Wifi },
  { id: 'text', label: 'Plain Text', icon: FileText },
  { id: 'vcard', label: 'vCard Contact', icon: User },
  { id: 'email', label: 'Email Link', icon: Mail },
  { id: 'phone', label: 'Phone Call', icon: Phone },
];

export default function QrCodeGeneratorPage() {
  const [qrType, setQrType] = useState<QrType>('url');

  // Input states
  const [urlInput, setUrlInput] = useState('https://www.toolout.online');
  const [textInput, setTextInput] = useState('Hello from ToolOut!');

  // WiFi states
  const [wifiSsid, setWifiSsid] = useState('MyHomeNetwork');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiAuth, setWifiAuth] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);

  // Email states
  const [emailTo, setEmailTo] = useState('contact@example.com');
  const [emailSubject, setEmailSubject] = useState('Inquiry');
  const [emailBody, setEmailBody] = useState(
    'Hello, I would like to inquire about...'
  );

  // Phone states
  const [phoneNumber, setPhoneNumber] = useState('+1234567890');

  // VCard states
  const [vcardFirst, setVcardFirst] = useState('Alex');
  const [vcardLast, setVcardLast] = useState('Morgan');
  const [vcardOrg, setVcardOrg] = useState('Acme Labs');
  const [vcardEmail, setVcardEmail] = useState('alex@example.com');
  const [vcardPhone, setVcardPhone] = useState('+1-555-0199');
  const [vcardUrl, setVcardUrl] = useState('https://example.com');

  // Style customization
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [errorCorrection, setErrorCorrection] = useState<'L' | 'M' | 'Q' | 'H'>(
    'H'
  );
  const [margin, setMargin] = useState(2);
  const [size] = useState(400);

  // Logo upload
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  // Canvas & preview states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [svgString, setSvgString] = useState('');
  const [copied, setCopied] = useState(false);

  // Compute final payload string based on active tab
  const getRawPayload = (): string => {
    switch (qrType) {
      case 'url':
        return urlInput.trim() || 'https://www.toolout.online';
      case 'text':
        return textInput || ' ';
      case 'wifi':
        return `WIFI:T:${wifiAuth};S:${wifiSsid};P:${wifiPassword};H:${
          wifiHidden ? 'true' : 'false'
        };;`;
      case 'email': {
        const params = new URLSearchParams();
        if (emailSubject) params.set('subject', emailSubject);
        if (emailBody) params.set('body', emailBody);
        const q = params.toString();
        return `mailto:${emailTo}${q ? `?${q}` : ''}`;
      }
      case 'phone':
        return `tel:${phoneNumber.replace(/\s+/g, '')}`;
      case 'vcard':
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `N:${vcardLast};${vcardFirst};;;`,
          `FN:${vcardFirst} ${vcardLast}`.trim(),
          vcardOrg ? `ORG:${vcardOrg}` : '',
          vcardEmail ? `EMAIL:${vcardEmail}` : '',
          vcardPhone ? `TEL:${vcardPhone}` : '',
          vcardUrl ? `URL:${vcardUrl}` : '',
          'END:VCARD',
        ]
          .filter(Boolean)
          .join('\n');
      default:
        return 'https://www.toolout.online';
    }
  };

  // Render QR Code onto Canvas & generate SVG
  useEffect(() => {
    let cancelled = false;
    const rawPayload = getRawPayload();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ecLevel = logoUrl ? 'H' : errorCorrection;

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
        if (err || cancelled) {
          if (err) console.error('QR Code generation error:', err);
          return;
        }

        if (logoUrl) {
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            if (cancelled) return;
            const logoSize = Math.floor(size * 0.22);
            const x = (size - logoSize) / 2;
            const y = (size - logoSize) / 2;
            const pad = 6;

            ctx.fillStyle = bgColor;
            ctx.beginPath();
            ctx.roundRect(
              x - pad,
              y - pad,
              logoSize + pad * 2,
              logoSize + pad * 2,
              8
            );
            ctx.fill();

            ctx.drawImage(img, x, y, logoSize, logoSize);
          };
          img.src = logoUrl;
        }
      }
    );

    QRCodeLib.toString(
      rawPayload,
      {
        type: 'svg',
        width: size,
        margin: margin,
        color: {
          dark: fgColor,
          light: bgColor,
        },
        errorCorrectionLevel: ecLevel,
      },
      (err, string) => {
        if (!cancelled && !err && string) {
          setSvgString(string);
        }
      }
    );

    return () => {
      cancelled = true;
    };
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
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `toolout-qrcode-${Date.now()}.png`;
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!svgString) return;
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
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
            new ClipboardItem({ 'image/png': blob }),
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
      setLogoUrl(String(event.target?.result || ''));
    };
    reader.readAsDataURL(file);
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: 'PDF & Files', href: '/tools' },
        { label: 'QR Code Studio' },
      ]}
      eyebrow="DESIGN & FILES · VECTOR QR STUDIO"
      title="Custom QR Code Studio."
      italicTitleWord="Studio."
      description="Generate permanent custom QR codes for links, Wi-Fi networks, vCards, and plain text with custom colors, center logos, SVG, and high-res PNG export."
      processingMode="client"
      inputsArea={
        <div className="space-y-6 w-full min-w-0">
          {/* QR Type Selector Tabs */}
          <div
            role="tablist"
            aria-label="QR payload type"
            className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-2 flex flex-wrap gap-1.5"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            {QR_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = qrType === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setQrType(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border-[1.5px] ${
                    isActive
                      ? 'bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]'
                      : 'border-transparent text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Payload Forms */}
          <div
            className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-5 sm:p-6"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            {qrType === 'url' && (
              <FieldGroup
                label="Target Web URL"
                htmlFor="qr-url"
                helperText="Scanning opens the browser directly to this destination link."
              >
                <Input
                  id="qr-url"
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://yourwebsite.com/product"
                />
              </FieldGroup>
            )}

            {qrType === 'wifi' && (
              <div className="space-y-4">
                <FieldGroup label="Wi-Fi Network SSID" htmlFor="qr-ssid">
                  <Input
                    id="qr-ssid"
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    placeholder="Home or Office Network"
                  />
                </FieldGroup>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FieldGroup label="Security / Encryption" htmlFor="qr-auth">
                    <Select
                      id="qr-auth"
                      value={wifiAuth}
                      onChange={(e) =>
                        setWifiAuth(e.target.value as 'WPA' | 'WEP' | 'nopass')
                      }
                    >
                      <option value="WPA">WPA / WPA2 / WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">None (Open Network)</option>
                    </Select>
                  </FieldGroup>

                  <FieldGroup label="Wi-Fi Password" htmlFor="qr-wifi-pass">
                    <Input
                      id="qr-wifi-pass"
                      type="password"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      placeholder="Password"
                      disabled={wifiAuth === 'nopass'}
                    />
                  </FieldGroup>
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[var(--text-2)]">
                  <input
                    type="checkbox"
                    checked={wifiHidden}
                    onChange={(e) => setWifiHidden(e.target.checked)}
                    className="w-4 h-4 accent-[var(--accent)]"
                  />
                  <span>This is a hidden network (SSID not broadcasted)</span>
                </label>
              </div>
            )}

            {qrType === 'text' && (
              <FieldGroup label="Plain Text Content" htmlFor="qr-text">
                <textarea
                  id="qr-text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  rows={4}
                  placeholder="Type any message, serial number, or raw data..."
                  className="w-full p-3.5 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] focus:border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-3)] text-sm focus:outline-none"
                />
              </FieldGroup>
            )}

            {qrType === 'vcard' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FieldGroup label="First Name" htmlFor="qr-vc-first">
                    <Input
                      id="qr-vc-first"
                      type="text"
                      value={vcardFirst}
                      onChange={(e) => setVcardFirst(e.target.value)}
                      className="h-10 text-xs"
                    />
                  </FieldGroup>
                  <FieldGroup label="Last Name" htmlFor="qr-vc-last">
                    <Input
                      id="qr-vc-last"
                      type="text"
                      value={vcardLast}
                      onChange={(e) => setVcardLast(e.target.value)}
                      className="h-10 text-xs"
                    />
                  </FieldGroup>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FieldGroup label="Company / Org" htmlFor="qr-vc-org">
                    <Input
                      id="qr-vc-org"
                      type="text"
                      value={vcardOrg}
                      onChange={(e) => setVcardOrg(e.target.value)}
                      className="h-10 text-xs"
                    />
                  </FieldGroup>
                  <FieldGroup label="Phone" htmlFor="qr-vc-phone">
                    <Input
                      id="qr-vc-phone"
                      type="tel"
                      value={vcardPhone}
                      onChange={(e) => setVcardPhone(e.target.value)}
                      className="h-10 text-xs"
                    />
                  </FieldGroup>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FieldGroup label="Email" htmlFor="qr-vc-email">
                    <Input
                      id="qr-vc-email"
                      type="email"
                      value={vcardEmail}
                      onChange={(e) => setVcardEmail(e.target.value)}
                      className="h-10 text-xs"
                    />
                  </FieldGroup>
                  <FieldGroup label="Website URL" htmlFor="qr-vc-url">
                    <Input
                      id="qr-vc-url"
                      type="url"
                      value={vcardUrl}
                      onChange={(e) => setVcardUrl(e.target.value)}
                      className="h-10 text-xs"
                    />
                  </FieldGroup>
                </div>
              </div>
            )}

            {qrType === 'email' && (
              <div className="space-y-3">
                <FieldGroup label="Recipient Email" htmlFor="qr-email-to">
                  <Input
                    id="qr-email-to"
                    type="email"
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                  />
                </FieldGroup>
                <FieldGroup label="Email Subject" htmlFor="qr-email-subj">
                  <Input
                    id="qr-email-subj"
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                  />
                </FieldGroup>
                <FieldGroup label="Pre-filled Body" htmlFor="qr-email-body">
                  <textarea
                    id="qr-email-body"
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    rows={2}
                    className="w-full p-3 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] focus:border-[var(--border)] text-[var(--text)] text-sm focus:outline-none"
                  />
                </FieldGroup>
              </div>
            )}

            {qrType === 'phone' && (
              <FieldGroup
                label="Phone Number (with country code)"
                htmlFor="qr-phone"
              >
                <Input
                  id="qr-phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+1 (555) 012-3456"
                />
              </FieldGroup>
            )}
          </div>

          {/* Style & Appearance Controls */}
          <div
            className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
              <Palette className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Colors &amp; Custom Branding</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label
                  htmlFor="qr-fg-color"
                  className="text-xs font-semibold text-[var(--text-2)] block mb-1.5"
                >
                  QR Dots
                </label>
                <div className="flex items-center gap-2 bg-[var(--input)] p-1.5 rounded-xl border border-[var(--border-soft)]">
                  <input
                    id="qr-fg-color"
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                  />
                  <span className="text-xs font-mono text-[var(--text)] uppercase">
                    {fgColor}
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="qr-bg-color"
                  className="text-xs font-semibold text-[var(--text-2)] block mb-1.5"
                >
                  Background
                </label>
                <div className="flex items-center gap-2 bg-[var(--input)] p-1.5 rounded-xl border border-[var(--border-soft)]">
                  <input
                    id="qr-bg-color"
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                  />
                  <span className="text-xs font-mono text-[var(--text)] uppercase">
                    {bgColor}
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="qr-margin"
                  className="text-xs font-semibold text-[var(--text-2)] block mb-1.5"
                >
                  Quiet Margin
                </label>
                <select
                  id="qr-margin"
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full h-10 px-2.5 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] text-[var(--text)] text-xs font-medium focus:outline-none focus:border-[var(--border)]"
                >
                  <option value="0">None (0)</option>
                  <option value="1">Compact (1)</option>
                  <option value="2">Standard (2)</option>
                  <option value="4">Wide (4)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="qr-ec"
                  className="text-xs font-semibold text-[var(--text-2)] block mb-1.5"
                >
                  Error Recovery
                </label>
                <select
                  id="qr-ec"
                  value={errorCorrection}
                  onChange={(e) =>
                    setErrorCorrection(e.target.value as 'L' | 'M' | 'Q' | 'H')
                  }
                  disabled={Boolean(logoUrl)}
                  className="w-full h-10 px-2.5 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] text-[var(--text)] text-xs font-medium focus:outline-none focus:border-[var(--border)] disabled:opacity-50"
                >
                  <option value="L">L (7% recovery)</option>
                  <option value="M">M (15% recovery)</option>
                  <option value="Q">Q (25% recovery)</option>
                  <option value="H">H (30% for logo)</option>
                </select>
              </div>
            </div>

            {/* Logo Upload Box */}
            <div className="pt-3 border-t border-[var(--border-soft)]">
              <span className="text-xs font-semibold text-[var(--text-2)] block mb-2">
                Embed Center Logo / Icon (Optional)
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <label className="editorial-btn-secondary cursor-pointer px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>{logoUrl ? 'Replace Logo' : 'Upload Logo Image'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                </label>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl(null)}
                    className="theme-link text-xs font-semibold cursor-pointer bg-transparent border-0 p-0"
                  >
                    Remove Logo
                  </button>
                )}
                <span className="text-xs text-[var(--text-3)]">
                  Auto-sets Level H (30%) error correction
                </span>
              </div>
            </div>
          </div>
        </div>
      }
      previewArea={
        <div
          className="w-full rounded-[20px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] p-5 sm:p-6 flex flex-col items-center"
          style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
        >
          <div className="w-full flex items-center justify-between gap-2 mb-4">
            <span className="text-xs font-semibold text-[var(--text-2)] uppercase tracking-wider">
              Real-Time QR Preview
            </span>
            <span className="text-xs font-mono text-[var(--text-3)]">
              {size}×{size}px
            </span>
          </div>

          {/* Scannable QR Display with crisp quiet-zone tile */}
          <div className="w-full rounded-2xl bg-[var(--surface-2)] p-4 sm:p-5 border border-[var(--border-soft)] flex items-center justify-center">
            <div
              className="w-full max-w-[min(100%,280px)] aspect-square rounded-xl border-[1.5px] border-[var(--border)] p-3 sm:p-4 flex items-center justify-center overflow-hidden"
              style={{
                backgroundColor: bgColor,
                boxShadow: '3px 3px 0 var(--shadow-hard)',
              }}
            >
              <canvas
                ref={canvasRef}
                aria-label="Generated QR code preview"
                className="w-full h-full max-w-full max-h-full aspect-square object-contain block rounded-md"
              />
            </div>
          </div>

          {/* Download & Copy Buttons */}
          <div className="w-full mt-5 space-y-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="editorial-btn-primary w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download High-Res PNG</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadSvg}
                title="Download scalable vector graphic"
                className="editorial-btn-secondary w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download SVG</span>
              </button>

              <button
                type="button"
                onClick={handleCopyPng}
                className="editorial-btn-secondary w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied Image!' : 'Copy PNG'}</span>
              </button>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[var(--border-soft)] w-full text-center">
            <p className="text-xs text-[var(--text-3)] inline-flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
              <span>100% Vector Math · Never expires · Zero redirects</span>
            </p>
          </div>
        </div>
      }
      whyUseTitle="Permanent Static QR Codes With Custom Branding"
      whyUseIntro="Encode URLs, Wi-Fi credentials, vCard contacts, emails, and phone triggers directly into high-contrast QR matrices with zero intermediate redirects or scan limits."
      whyUseFeatures={[
        {
          title: 'Static, Non-Expiring Payloads',
          description:
            'Your destination link or Wi-Fi credentials are written straight into the QR matrix — no tracking servers or trial expiration.',
        },
        {
          title: 'Automatic Logo Redundancy',
          description:
            'Uploading a center brand icon automatically enforces Level H (30% error recovery) so smartphone cameras still scan cleanly.',
        },
        {
          title: 'Print-Ready SVG & PNG Exports',
          description:
            'Download crisp scalable SVG vectors for print flyers and signage or copy a high-resolution PNG directly to your clipboard.',
        },
      ]}
      idealWorkflowsTitle="Ideal Print & Digital Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Guest Wi-Fi Access Cards',
          description:
            'Generate scannable WPA/WPA2 Wi-Fi QR codes for offices, cafés, and guest rooms without sharing passwords aloud.',
        },
        {
          title: 'Digital Business vCards',
          description:
            'Bundle name, company, phone, email, and website into a standard vCard 3.0 QR code for conference badges and cards.',
        },
        {
          title: 'Branded Product Packaging',
          description:
            'Match QR foreground colors to your brand palette, embed a centered logo, and export clean SVG files for packaging.',
        },
      ]}
      faqs={[
        {
          question: 'Do QR codes generated on ToolOut ever expire?',
          answer:
            'No. ToolOut creates static QR codes where the destination URL or information is directly encoded into the matrix. There are no intermediary redirection servers, tracking links, or trial periods. Your QR codes remain active forever.',
        },
        {
          question: 'Will the QR code scan if I add a company logo?',
          answer:
            "Yes. When a logo is uploaded, ToolOut automatically switches the Error Correction Level to 'H' (High), allowing up to 30% of the code to be covered while remaining readable by smartphone cameras.",
        },
        {
          question: 'What color contrast works best for reliable scanning?',
          answer:
            'Keep a dark foreground (such as #000000) against a bright, light background (such as #ffffff) with at least a Standard (2) quiet margin so camera sensors can isolate the finder squares.',
        },
      ]}
      relatedToolIds={['upi-qr-generator', 'link-shortener', 'image-resizer']}
    />
  );
}
