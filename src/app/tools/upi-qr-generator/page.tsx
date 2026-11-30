'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  IndianRupee,
  QrCode,
  Copy,
  Check,
  Download,
  RefreshCw,
  Smartphone,
  Share2,
  Sparkles,
  Printer,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import QRCodeLib from 'qrcode';
import {
  ToolShell,
  StepHeader,
  FieldGroup,
  Input,
  PrivacyNote,
  Badge,
} from '@/components/tool-shell';

const POPULAR_HANDLES = [
  '@okaxis',
  '@okhdfcbank',
  '@oksbi',
  '@paytm',
  '@ybl',
  '@ibl',
  '@apl',
  '@upi',
];

const PRESET_AMOUNTS = [50, 100, 250, 500, 1000, 2000, 5000];

const SUPPORTED_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'CRED'];

function normalizeSvgForDisplay(rawSvg: string): string {
  // Strip any hardcoded width/height attributes from qrcode output so SVG scales 100% via CSS
  return rawSvg.replace(
    /<svg\b([^>]*)>/i,
    (match, attrs) => {
      const cleanedAttrs = attrs
        .replace(/\s+width="[^"]*"/gi, '')
        .replace(/\s+height="[^"]*"/gi, '');
      return `<svg${cleanedAttrs} preserveAspectRatio="xMidYMid meet">`;
    }
  );
}

export default function UpiQrGeneratorPage() {
  // Input states
  const [upiId, setUpiId] = useState('apexstore@okhdfcbank');
  const [payeeName, setPayeeName] = useState('Apex Store');
  const [isFixedAmount, setIsFixedAmount] = useState(true);
  const [amount, setAmount] = useState('250');
  const [note, setNote] = useState('Order Payment');
  const [refId, setRefId] = useState('TXN482910');

  // UI & feedback states
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [displaySvg, setDisplaySvg] = useState('');
  const [exportSvg, setExportSvg] = useState('');
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setRefId(`TXN${Math.floor(100000 + Math.random() * 900000)}`);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setCanShare(true);
    }
  }, []);

  // Validation
  const isValidUpi = useMemo(() => {
    if (!upiId.trim()) return false;
    const parts = upiId.trim().split('@');
    return parts.length === 2 && parts[0].length >= 2 && parts[1].length >= 2;
  }, [upiId]);

  // Compute official NPCI UPI Deep Link URI
  const upiUri = useMemo(() => {
    const trimmedUpi = upiId.trim();
    if (!trimmedUpi) return '';

    const params = new URLSearchParams();
    params.set('pa', trimmedUpi);

    if (payeeName.trim()) {
      params.set('pn', payeeName.trim());
    }

    if (isFixedAmount && amount && Number(amount) > 0) {
      params.set('am', Number(amount).toFixed(2));
    }

    params.set('cu', 'INR');

    if (note.trim()) {
      params.set('tn', note.trim());
    }

    if (refId.trim()) {
      params.set('tr', refId.trim());
    }

    return `upi://pay?${params.toString()}`;
  }, [upiId, payeeName, isFixedAmount, amount, note, refId]);

  const handleBankHandleClick = (handle: string) => {
    if (!upiId) {
      setUpiId(`username${handle}`);
      return;
    }
    if (upiId.includes('@')) {
      const prefix = upiId.split('@')[0] || 'username';
      setUpiId(`${prefix}${handle}`);
    } else {
      setUpiId(`${upiId}${handle}`);
    }
  };

  const handleAddAmount = (addVal: number) => {
    setIsFixedAmount(true);
    const curr = Number(amount) || 0;
    setAmount(String(curr + addVal));
  };

  const handleSetPresetAmount = (val: number) => {
    setIsFixedAmount(true);
    setAmount(String(val));
  };

  const handleRegenerateRef = () => {
    setRefId(`TXN${Math.floor(100000 + Math.random() * 900000)}`);
  };

  const handleReset = () => {
    setUpiId('apexstore@okhdfcbank');
    setPayeeName('Apex Store');
    setIsFixedAmount(true);
    setAmount('250');
    setNote('Order Payment');
    handleRegenerateRef();
  };

  // Generate crisp inline SVG for display (with 4-module quiet zone) and high-res SVG string for export
  useEffect(() => {
    if (!upiUri || !isValidUpi) {
      setDisplaySvg('');
      setExportSvg('');
      return;
    }

    let cancelled = false;
    setIsGenerating(true);

    QRCodeLib.toString(
      upiUri,
      {
        type: 'svg',
        margin: 4, // 4-module quiet zone inside tile
        color: {
          dark: '#17140F',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'H',
      },
      (err, svg) => {
        if (cancelled) return;
        setIsGenerating(false);
        if (!err && svg) {
          setDisplaySvg(normalizeSvgForDisplay(svg));
          // High-res export SVG explicitly sized to 1024x1024
          const sizedExport = svg.replace(
            /<svg\b([^>]*)>/i,
            (_m, attrs) => {
              const cleaned = attrs
                .replace(/\s+width="[^"]*"/gi, '')
                .replace(/\s+height="[^"]*"/gi, '');
              return `<svg${cleaned} width="1024" height="1024">`;
            }
          );
          setExportSvg(sizedExport);
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [upiUri, isValidUpi]);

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

  // Generate fixed 1024px high-resolution PNG on demand (separated from screen display size)
  const handleDownloadRawQr = async () => {
    if (!upiUri || !isValidUpi) return;
    try {
      const exportCanvas = document.createElement('canvas');
      await QRCodeLib.toCanvas(exportCanvas, upiUri, {
        width: 1024,
        margin: 4,
        color: {
          dark: '#17140F',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'H',
      });
      const link = document.createElement('a');
      const sanitizedUpi = (upiId.split('@')[0] || 'upi').replace(/[^a-zA-Z0-9]/g, '_');
      link.download = `UPI-QR-${sanitizedUpi}-${isFixedAmount && amount ? amount : 'open'}-1024px.png`;
      link.href = exportCanvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error('QR PNG export failed:', e);
    }
  };

  const handleDownloadSvg = () => {
    if (!exportSvg) return;
    const blob = new Blob([exportSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const sanitizedUpi = (upiId.split('@')[0] || 'upi').replace(/[^a-zA-Z0-9]/g, '_');
    link.download = `UPI-QR-${sanitizedUpi}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (!upiUri) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `UPI Payment - ${payeeName || 'Merchant'}`,
          text: `Pay ${isFixedAmount && amount ? `₹${amount}` : 'via UPI'} to ${payeeName || upiId} using Google Pay, PhonePe, or Paytm:`,
          url: upiUri,
        });
      } catch {
        // User cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  // Generate high-res 1200x1650 print poster with 1024px QR core
  const handleDownloadStandee = async () => {
    if (!upiUri || !isValidUpi) return;
    try {
      const qrCanvas = document.createElement('canvas');
      await QRCodeLib.toCanvas(qrCanvas, upiUri, {
        width: 1024,
        margin: 4,
        color: {
          dark: '#17140F',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'H',
      });

      const card = document.createElement('canvas');
      const width = 900;
      const height = 1240;
      card.width = width;
      card.height = height;
      const ctx = card.getContext('2d');
      if (!ctx) return;

      // Warm editorial poster card surface
      ctx.fillStyle = '#FBF8F1';
      ctx.beginPath();
      ctx.roundRect(0, 0, width, height, 32);
      ctx.fill();

      // Solid ink header block (no gradients)
      ctx.fillStyle = '#17140F';
      ctx.beginPath();
      ctx.roundRect(0, 0, width, 220, [32, 32, 0, 0]);
      ctx.fill();

      // Vermilion accent hairline under header
      ctx.fillStyle = '#C73E14';
      ctx.fillRect(0, 214, width, 6);

      ctx.fillStyle = '#F4EFE6';
      ctx.font = 'bold 38px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCAN & PAY WITH ANY UPI APP', width / 2, 95);

      ctx.fillStyle = '#EFC15A';
      ctx.font = '600 22px sans-serif';
      ctx.fillText('GPay  •  PhonePe  •  Paytm  •  BHIM  •  CRED', width / 2, 152);

      // Draw crisp white QR tile
      const qrSize = 540;
      const qrX = (width - qrSize) / 2;
      const qrY = 280;

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#17140F';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48, 24);
      ctx.fill();
      ctx.stroke();

      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

      // Payee details
      const textStartY = qrY + qrSize + 95;
      ctx.fillStyle = '#17140F';
      ctx.font = 'bold 40px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((payeeName.trim() || 'Merchant Store').slice(0, 32), width / 2, textStartY);

      ctx.fillStyle = '#4A443B';
      ctx.font = '500 24px monospace';
      ctx.fillText(`UPI ID: ${upiId.trim().slice(0, 42)}`, width / 2, textStartY + 46);

      if (isFixedAmount && Number(amount) > 0) {
        const amtPillY = textStartY + 90;
        const amtStr = `₹ ${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

        ctx.fillStyle = '#DCEBDD';
        ctx.strokeStyle = '#2F6B4A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect((width - 360) / 2, amtPillY, 360, 72, 36);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#2F6B4A';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText(amtStr, width / 2, amtPillY + 48);
      }

      ctx.fillStyle = '#5C564C';
      ctx.font = '600 20px sans-serif';
      ctx.fillText('BHIM UPI • Powered by NPCI', width / 2, height - 44);

      const link = document.createElement('a');
      const sanitizedUpi = (upiId.split('@')[0] || 'upi').replace(/[^a-zA-Z0-9]/g, '_');
      link.download = `UPI-Merchant-Standee-${sanitizedUpi}.png`;
      link.href = card.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error('Standee PNG export failed:', e);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const breadcrumbs = [
    { label: 'Business', href: '/tools' },
    { label: 'UPI QR Code Generator' },
  ];

  const whyUseFeatures = [
    {
      title: 'Enter UPI & Payee Details',
      description: 'Provide your Virtual Payment Address (e.g. yourname@okhdfcbank) and store or receiver name with instant handle pills.',
    },
    {
      title: 'Set Dynamic or Open Amount',
      description: 'Lock the exact rupee amount for instant, typo-free billing, or switch to Open Amount for flexible customer entry.',
    },
    {
      title: 'Download or Print Standee',
      description: 'Export crisp 1024px PNG, vector SVG, printable A4 merchant standee, or share a one-tap payment link.',
    },
  ];

  const idealWorkflows = [
    {
      title: 'Retail Counter Standees',
      description: 'Print a high-contrast A4 counter standee with your store name, UPI VPA, and BHIM UPI header for walk-in customers.',
    },
    {
      title: 'Freelance & Invoice Settlement',
      description: 'Embed exact invoice totals and order reference IDs so clients pay the exact rupee amount in a single scan.',
    },
    {
      title: 'WhatsApp & Mobile Payment Links',
      description: 'Share direct NPCI upi://pay deep links or high-resolution QR images directly in order confirmations and chat.',
    },
  ];

  const faqs = [
    {
      question: 'What is a dynamic UPI QR code?',
      answer:
        'A dynamic UPI QR code embeds both the recipient UPI VPA and a specific transaction amount (plus optional order reference). When scanned in Google Pay, PhonePe, or Paytm, the amount is automatically pre-filled and locked, preventing manual typos.',
    },
    {
      question: 'Does ToolOut charge any commission or processing fee?',
      answer:
        'No. ToolOut is 100% free and runs directly in your browser. Payments go straight peer-to-peer between your customer’s bank and your bank via the official NPCI UPI protocol.',
    },
    {
      question: 'Can this QR code be scanned with any UPI app?',
      answer:
        'Yes. It follows the standard NPCI URI format (upi://pay?pa=...&pn=...&am=...&cu=INR), supported across Google Pay, PhonePe, Paytm, BHIM, CRED, Amazon Pay, and all official Indian banking apps.',
    },
    {
      question: 'Can I generate a QR code without a fixed amount?',
      answer:
        'Yes. Switch the amount toggle to Open Amount so customers can enter their own payment value after scanning.',
    },
    {
      question: 'Is my UPI ID or payment data sent to any server?',
      answer:
        'Never. All QR generation, vector creation, and standee poster rendering run locally inside your browser with zero external requests.',
    },
  ];

  const relatedToolIds = ['invoice-generator', 'qr-code-generator', 'exam-photo-resizer'];

  return (
    <>
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 15mm 20mm;
          }
          html, body {
            background: #ffffff !important;
            color: #17140f !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
          }
          header, footer, nav, button, .site-header, .editorial-footer, .workspace-nav-wrap, .no-print,
          .editorial-tool-shell > div > :not([aria-label="Tool workspace"]),
          [aria-label="Tool workspace"] > div > div:first-child {
            display: none !important;
          }
          .editorial-tool-shell, .editorial-tool-shell > div, section[aria-label="Tool workspace"],
          section[aria-label="Tool workspace"] > div, aside[aria-label="Live preview and results"] {
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            position: static !important;
            background: transparent !important;
          }
          #upi-standee-card {
            display: block !important;
            visibility: visible !important;
            width: 100% !important;
            max-width: 140mm !important;
            margin: 15mm auto !important;
            box-shadow: none !important;
            border: 2px solid #17140f !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <ToolShell
        breadcrumbs={breadcrumbs}
        eyebrow="BUSINESS TOOL · NPCI UPI PAYMENTS"
        title="Dynamic UPI QR Code Generator."
        italicTitleWord="Generator."
        description="Create NPCI-compliant scannable UPI payment QR codes with locked rupee amounts, merchant names, and reference notes for Google Pay, PhonePe, Paytm, and BHIM."
        icon={<IndianRupee className="w-7 h-7 text-[var(--text)]" />}
        iconBgColor="var(--art-marigold)"
        processingMode="client"
        badges={[
          { label: 'NPCI Standard Compliant', variant: 'success' },
          { label: 'Zero Commission', variant: 'neutral' },
          { label: '100% Client-Side', variant: 'neutral' },
        ]}
        inputsArea={
          <div className="space-y-6 w-full min-w-0">
            {/* Configuration Form Card */}
            <div
              className="p-4 sm:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-5 box-border min-w-0"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <StepHeader
                step={1}
                title="Payee & Amount Details"
                subtitle="Configure your payment parameters"
                action={
                  <button
                    type="button"
                    onClick={handleReset}
                    className="theme-link inline-flex items-center gap-1.5 text-xs font-semibold bg-transparent border-0 p-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                }
              />

              {/* UPI ID / VPA */}
              <div className="space-y-2 min-w-0">
                <FieldGroup
                  label="UPI ID / VPA"
                  htmlFor="upiId"
                  required
                  action={
                    isValidUpi ? (
                      <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                        Valid format
                      </Badge>
                    ) : upiId.trim() ? (
                      <Badge variant="warning" size="sm" icon={<AlertCircle className="w-3 h-3" />}>
                        Needs @handle
                      </Badge>
                    ) : null
                  }
                >
                  <div className="relative flex items-center min-w-0">
                    <span className="absolute left-3.5 font-mono text-sm font-bold text-[var(--text-3)] pointer-events-none">
                      @
                    </span>
                    <Input
                      id="upiId"
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value.toLowerCase().trim())}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="e.g. yourname@okaxis, store@paytm"
                      className="pl-9 font-mono"
                      style={{
                        backgroundColor: 'var(--input)',
                        color: 'var(--text)',
                        borderColor: 'var(--border-soft)',
                        boxShadow: '2px 2px 0 var(--border-soft)',
                      }}
                    />
                  </div>
                </FieldGroup>

                {/* Quick Bank Handles (wrapping pills) */}
                <div className="pt-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-3)] block mb-1.5">
                    Quick Handles:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {POPULAR_HANDLES.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => handleBankHandleClick(h)}
                        className="rounded-lg border border-[var(--border-soft)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-mono font-medium text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Payee Name */}
              <FieldGroup label="Payee / Merchant Name" htmlFor="payeeName">
                <Input
                  id="payeeName"
                  type="text"
                  value={payeeName}
                  onChange={(e) => setPayeeName(e.target.value)}
                  placeholder="e.g. Apex Store or Rahul Sharma"
                  style={{
                    backgroundColor: 'var(--input)',
                    color: 'var(--text)',
                    borderColor: 'var(--border-soft)',
                    boxShadow: '2px 2px 0 var(--border-soft)',
                  }}
                />
              </FieldGroup>

              {/* Amount Mode Switch & Amount Input */}
              <div className="pt-3 border-t border-[var(--border-soft)] space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]">
                    Payment Amount
                  </span>
                  <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setIsFixedAmount(true)}
                      aria-pressed={isFixedAmount}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer border ${
                        isFixedAmount
                          ? 'bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)]'
                          : 'border-transparent text-[var(--text-2)] hover:text-[var(--text)]'
                      }`}
                    >
                      Dynamic Amount
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFixedAmount(false)}
                      aria-pressed={!isFixedAmount}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer border ${
                        !isFixedAmount
                          ? 'bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)]'
                          : 'border-transparent text-[var(--text-2)] hover:text-[var(--text)]'
                      }`}
                    >
                      Open Amount
                    </button>
                  </div>
                </div>

                {isFixedAmount ? (
                  <div className="space-y-3">
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 font-mono text-lg font-bold text-[var(--text-2)] pointer-events-none">
                        ₹
                      </span>
                      <Input
                        type="number"
                        inputMode="decimal"
                        min="1"
                        step="any"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        aria-label="Payment amount in rupees"
                        className="pl-8 font-mono text-base font-bold"
                        style={{
                          backgroundColor: 'var(--input)',
                          color: 'var(--text)',
                          borderColor: 'var(--border-soft)',
                          boxShadow: '2px 2px 0 var(--border-soft)',
                        }}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs text-[var(--text-3)] mb-1.5">
                        <span className="font-medium">Preset Amounts:</span>
                        {amount && Number(amount) > 0 && (
                          <button
                            type="button"
                            onClick={() => setAmount('')}
                            className="theme-link text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        {PRESET_AMOUNTS.map((val) => {
                          const isSelected = Number(amount) === val;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => handleSetPresetAmount(val)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                                isSelected
                                  ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)] font-bold'
                                  : 'border-[var(--border-soft)] bg-[var(--surface-2)] text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)]'
                              }`}
                            >
                              ₹{val.toLocaleString('en-IN')}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => handleAddAmount(100)}
                          className="rounded-lg border border-dashed border-[var(--border-soft)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)] cursor-pointer"
                        >
                          +₹100
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddAmount(500)}
                          className="rounded-lg border border-dashed border-[var(--border-soft)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)] cursor-pointer"
                        >
                          +₹500
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 text-xs text-[var(--text-2)] leading-relaxed">
                    <p className="font-semibold text-[var(--text)] mb-0.5">
                      Open Amount Mode Active
                    </p>
                    The payer will enter their desired rupee amount directly inside Google Pay, PhonePe, or Paytm after scanning.
                  </div>
                )}
              </div>

              {/* Transaction Note & Reference ID (stack below 640px) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-soft)]">
                <FieldGroup label="Transaction Note" htmlFor="note">
                  <Input
                    id="note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Dinner, Inv #104"
                    style={{
                      backgroundColor: 'var(--input)',
                      color: 'var(--text)',
                      borderColor: 'var(--border-soft)',
                      boxShadow: '2px 2px 0 var(--border-soft)',
                    }}
                  />
                </FieldGroup>

                <FieldGroup
                  label="Ref / Order ID"
                  htmlFor="refId"
                  action={
                    <button
                      type="button"
                      onClick={handleRegenerateRef}
                      className="theme-link text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                    >
                      Regenerate
                    </button>
                  }
                >
                  <Input
                    id="refId"
                    type="text"
                    value={refId}
                    onChange={(e) => setRefId(e.target.value)}
                    placeholder="e.g. TXN981240"
                    className="font-mono"
                    style={{
                      backgroundColor: 'var(--input)',
                      color: 'var(--text)',
                      borderColor: 'var(--border-soft)',
                      boxShadow: '2px 2px 0 var(--border-soft)',
                    }}
                  />
                </FieldGroup>
              </div>

              <PrivacyNote runsInBrowser={true} />
            </div>

            {/* One-Tap Mobile Intent Card */}
            <div
              className="no-print rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--success-soft)] p-4 sm:p-5 space-y-3 box-border min-w-0"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--success)] mb-1">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>One-Tap Mobile Payment Link</span>
                </div>
                <p className="text-xs text-[var(--text-2)] leading-relaxed">
                  Open this link on your phone or share with customers to trigger Google Pay, PhonePe, or Paytm automatically.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
                <a
                  href={upiUri || '#'}
                  className={`editorial-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold min-h-[44px] w-full sm:w-auto sm:flex-1 no-underline ${
                    !isValidUpi ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Pay via UPI App</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>

                {canShare && (
                  <button
                    type="button"
                    onClick={handleShare}
                    disabled={!isValidUpi}
                    className="editorial-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold min-h-[44px] w-full sm:w-auto cursor-pointer disabled:opacity-50"
                  >
                    <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Share</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyLink}
                  disabled={!isValidUpi}
                  className="editorial-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold min-h-[44px] w-full sm:w-auto cursor-pointer disabled:opacity-50"
                >
                  {copiedLink ? (
                    <Check className="h-4 w-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{copiedLink ? 'Link Copied!' : 'Copy UPI Link'}</span>
                </button>
              </div>
            </div>
          </div>
        }
        previewArea={
          <div className="w-full min-w-0 space-y-4">
            {/* Merchant Counter Standee Card (scales fluidly within preview card) */}
            <div
              id="upi-standee-card"
              data-testid="upi-preview-card"
              className="w-full min-w-0 box-border rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] overflow-hidden text-center"
              style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
            >
              {/* Crisp Warm Editorial Standee Header (solid semantic tokens, no gradients) */}
              <div
                className="px-4 sm:px-6 pt-4 pb-3.5 text-[var(--text)] border-b-[1.5px] border-[var(--border)]"
                style={{ backgroundColor: 'var(--art-marigold)' }}
              >
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold tracking-widest text-[var(--text)] uppercase">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>BHIM UPI Instant Payment</span>
                </div>
                <h2 className="mt-1 text-sm sm:text-base font-bold tracking-tight text-[var(--text)] uppercase">
                  Scan &amp; Pay with Any UPI App
                </h2>

                {/* Wrapping Provider Badges */}
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                  {SUPPORTED_APPS.map((name) => (
                    <span
                      key={name}
                      className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs font-semibold text-[var(--text)]"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Inner Preview Body (16px mobile padding, 24px desktop padding) */}
              <div className="p-4 sm:p-6 bg-[var(--surface-2)] min-w-0 box-border">
                {/* White QR Tile: width 100%, max-width min(100%, 320px), aspect-ratio 1/1, centered */}
                <div
                  data-testid="upi-qr-tile"
                  className="relative box-border w-full max-w-[min(100%,320px)] min-w-0 aspect-square mx-auto rounded-2xl border-[1.5px] border-[var(--border)] bg-white p-3 sm:p-4 flex items-center justify-center overflow-hidden"
                  style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
                >
                  {isValidUpi && displaySvg ? (
                    <div
                      className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:aspect-square [&>svg]:block"
                      dangerouslySetInnerHTML={{ __html: displaySvg }}
                      aria-label={`UPI Payment QR Code for ${upiId}`}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full h-full text-[#4A443B] p-3">
                      <QrCode className="h-12 w-12 mb-2 stroke-[1.5]" aria-hidden="true" />
                      <p className="text-xs text-center font-medium">
                        Enter a valid UPI ID (e.g. name@bank) to generate your QR code.
                      </p>
                    </div>
                  )}

                  {isGenerating && (
                    <div className="absolute inset-0 bg-white flex items-center justify-center">
                      <RefreshCw className="h-6 w-6 animate-spin text-[#C73E14]" aria-hidden="true" />
                    </div>
                  )}
                </div>

                {/* Amount Pill (wraps & breaks nicely on long numbers) */}
                <div className="mt-4 w-full min-w-0">
                  {isFixedAmount && Number(amount) > 0 ? (
                    <div className="inline-flex flex-wrap items-center justify-center gap-1.5 max-w-full rounded-full border border-[var(--border-soft)] bg-[var(--success-soft)] px-4 py-1 text-[var(--success)] break-words">
                      <span className="text-xs uppercase tracking-wider font-semibold">
                        Amount:
                      </span>
                      <span className="text-base sm:text-lg font-bold font-mono break-all">
                        ₹ {Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ) : (
                    <span className="inline-flex items-center rounded-full border border-[var(--border-soft)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--text-2)] break-words">
                      Payer enters amount upon scanning
                    </span>
                  )}
                </div>

                {/* Payee Info (breaks long UPI IDs cleanly inside card bounds) */}
                <div className="mt-3 text-center w-full min-w-0">
                  <p className="text-sm font-bold text-[var(--text)] break-words">
                    {payeeName.trim() || 'Merchant Store'}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 min-w-0">
                    <span className="font-mono text-xs text-[var(--text-2)] break-all max-w-full">
                      {upiId || 'yourname@bank'}
                    </span>
                    {isValidUpi && (
                      <button
                        type="button"
                        onClick={handleCopyUpiId}
                        className="text-[var(--accent)] hover:text-[var(--text)] p-1 shrink-0 cursor-pointer bg-transparent border-0"
                        title="Copy UPI ID"
                        aria-label="Copy UPI ID"
                      >
                        {copiedUpi ? (
                          <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>

                  {note.trim() && (
                    <p className="mt-1 text-xs text-[var(--text-3)] italic break-words">
                      Note: {note}
                    </p>
                  )}
                </div>
              </div>

              {/* Standee Card Footer */}
              <div className="border-t border-[var(--border-soft)] bg-[var(--surface)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-3)]">
                <span className="break-all">
                  Ref: <strong className="font-mono text-[var(--text)]">{refId}</strong>
                </span>
                <span className="font-semibold text-[var(--text-2)]">BHIM UPI • NPCI</span>
              </div>
            </div>

            {/* Download & Export Buttons (responsive wrap/stack) */}
            <div className="no-print space-y-2.5 w-full min-w-0">
              <button
                type="button"
                onClick={handleDownloadStandee}
                disabled={!isValidUpi}
                className="editorial-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold min-h-[46px] cursor-pointer disabled:opacity-50"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Download Standee Poster (PNG)</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadRawQr}
                  disabled={!isValidUpi}
                  className="editorial-btn-secondary w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold min-h-[42px] cursor-pointer disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>High-Res QR (1024px PNG)</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  disabled={!isValidUpi || !exportSvg}
                  className="editorial-btn-secondary w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold min-h-[42px] cursor-pointer disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Vector QR (SVG)</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  disabled={!isValidUpi}
                  className="editorial-btn-secondary w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold min-h-[42px] cursor-pointer disabled:opacity-50"
                >
                  {copiedLink ? (
                    <Check className="h-3.5 w-3.5 text-[var(--success)] shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{copiedLink ? 'Copied UPI URI' : 'Copy UPI Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={!isValidUpi}
                  className="editorial-btn-secondary w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold min-h-[42px] cursor-pointer disabled:opacity-50"
                >
                  <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Print (A4 Poster)</span>
                </button>
              </div>
            </div>

            {/* Encoded UPI URI Display */}
            {isValidUpi && (
              <div className="no-print rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] p-3.5 box-border min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-3)]">
                    Encoded UPI URI
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="theme-link inline-flex items-center gap-1 text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                  >
                    {copiedLink ? (
                      <Check className="h-3 w-3 text-[var(--success)]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="font-mono text-xs text-[var(--text-2)] break-all bg-[var(--surface-2)] p-2.5 rounded-xl border border-[var(--border-soft)] select-all m-0">
                  {upiUri}
                </p>
              </div>
            )}
          </div>
        }
        whyUseTitle="Instant, Zero-Fee UPI Payment Collection"
        whyUseIntro="Accept exact-amount payments across Google Pay, PhonePe, Paytm, BHIM, and CRED without payment gateway commissions or customer typing errors."
        whyUseFeatures={whyUseFeatures}
        idealWorkflowsTitle="Ideal Payment Workflows"
        workflowsTone="sage"
        idealWorkflows={idealWorkflows}
        faqs={faqs}
        relatedToolIds={relatedToolIds}
      />
    </>
  );
}
