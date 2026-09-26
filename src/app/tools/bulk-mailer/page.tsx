"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft, Mail, Upload, FileText, Send, CheckCircle2,
  AlertCircle, RefreshCw, Sparkles, User, LogOut, Check,
  Download, Eye, Sliders, ShieldCheck, Zap, ExternalLink
} from "lucide-react";
import confetti from "canvas-confetti";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";
import {
  signInWithGoogleForGmail,
  logoutFirebase,
  onUserAuthStateChanged
} from "@/lib/firebase";
import {
  parseCsvContent,
  interpolateTemplate,
  buildRawEmail,
  sendViaGmailApi,
  delay,
  type Recipient,
  type SendStatusProgress
} from "@/lib/bulkMailCore";

const SAMPLE_CSV = `email,name,company
alex@example.com,Alex,Acme Corp
sarah@innovate.io,Sarah,Innovate Labs
david@techflow.dev,David,TechFlow Studios`;

export default function BulkMailerPage() {
  // Auth state
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [dismissDnsNotice, setDismissDnsNotice] = useState(false);

  // Campaign state
  const [senderName, setSenderName] = useState("Mritunjay Kumar");
  const [subject, setSubject] = useState("Excited to connect with {company}!");
  const [body, setBody] = useState(`Hi {name},

I came across {company} and was genuinely impressed by your team's focus on software craftsmanship.

I am a Full Stack Developer & AI Engineer specializing in React 19, TypeScript, and high-performance web systems. I'd love to share some ideas on how we could accelerate your product roadmap.

Would you be open to a brief 10-minute introductory conversation this week?

Best regards,
Mritunjay Kumar
Lead Architect · https://mritify.online`);

  // Recipients
  const [recipients, setRecipients] = useState<Recipient[]>([
    { email: "team@acme.org", name: "Jordan", company: "Acme Labs" },
    { email: "lead@hypergrowth.io", name: "Taylor", company: "Hypergrowth Inc" },
    { email: "contact@stellartech.dev", name: "Morgan", company: "StellarTech" }
  ]);
  const [csvRawText, setCsvRawText] = useState("");
  const [activeInputMode, setActiveInputMode] = useState<"upload" | "paste">("upload");

  // Dispatch Controls
  const [delaySeconds, setDelaySeconds] = useState(1);
  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState<SendStatusProgress>({
    total: 0,
    sent: 0,
    failed: 0,
    inProgress: false,
    currentEmail: "",
    logs: []
  });

  // Track Firebase Auth
  useEffect(() => {
    const unsubscribe = onUserAuthStateChanged(user => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Handle Google Login
  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const { user, googleAccessToken } = await signInWithGoogleForGmail();
      setCurrentUser(user);
      setGoogleAccessToken(googleAccessToken);
      if (user.displayName) setSenderName(user.displayName);
    } catch (err: any) {
      setAuthError(err.message || "Failed to authenticate with Google Gmail API");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await logoutFirebase();
    setCurrentUser(null);
    setGoogleAccessToken(null);
  };

  // CSV file upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = String(event.target?.result || "");
      const parsed = parseCsvContent(content);
      if (parsed.length > 0) {
        setRecipients(parsed);
      }
    };
    reader.readAsText(file);
  };

  // Paste CSV handler
  const handleParsePasted = () => {
    const parsed = parseCsvContent(csvRawText);
    if (parsed.length > 0) {
      setRecipients(parsed);
    }
  };

  // Download template CSV
  const downloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "recipients_sample.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Insert token into body
  const insertToken = (token: string) => {
    setBody(prev => prev + ` ${token} `);
  };

  // Execute bulk send
  const startBulkDispatch = async () => {
    if (recipients.length === 0) return;
    if (!subject.trim() || !body.trim()) {
      alert("Please specify a valid subject and email message body.");
      return;
    }

    setIsSending(true);
    const newProgress: SendStatusProgress = {
      total: recipients.length,
      sent: 0,
      failed: 0,
      inProgress: true,
      currentEmail: "",
      logs: []
    };
    setProgress(newProgress);

    const token = googleAccessToken;
    const fromEmail = currentUser?.email || "sender@toolout.online";

    for (let i = 0; i < recipients.length; i++) {
      const recipient = recipients[i];
      newProgress.currentEmail = recipient.email;

      const personalizedSubject = interpolateTemplate(subject, recipient);
      const personalizedBody = interpolateTemplate(body, recipient).replace(/\n/g, "<br />");

      try {
        if (token) {
          // Send live via Gmail API
          const rawMime = buildRawEmail({
            to: recipient.email,
            fromName: senderName,
            fromEmail: fromEmail,
            subject: personalizedSubject,
            html: personalizedBody
          });
          await sendViaGmailApi({ accessToken: token, rawEmail: rawMime });
        } else {
          // Simulation / Demo Mode (with realistic latency)
          await delay(800);
        }

        newProgress.sent += 1;
        newProgress.logs.unshift({
          email: recipient.email,
          success: true,
          message: `Delivered to ${recipient.email} (${recipient.name || "Recipient"})`,
          timestamp: new Date().toLocaleTimeString()
        });
      } catch (err: any) {
        newProgress.failed += 1;
        newProgress.logs.unshift({
          email: recipient.email,
          success: false,
          message: `Delivery failed: ${err.message}`,
          timestamp: new Date().toLocaleTimeString()
        });
      }

      setProgress({ ...newProgress });

      // Throttle delay between sends
      if (i < recipients.length - 1) {
        await delay(delaySeconds * 1000);
      }
    }

    newProgress.inProgress = false;
    setProgress({ ...newProgress });
    setIsSending(false);

    // Trigger celebration
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // Preview sample for first recipient
  const sampleRecipient = recipients[0] || { email: "sample@company.com", name: "Alex", company: "Acme Labs" };
  const previewSubject = interpolateTemplate(subject, sampleRecipient);
  const previewBody = interpolateTemplate(body, sampleRecipient);

  return (
    <div className="tool-screen">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Bulk Mail Automation</span>
      </div>

      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <Mail className="w-3.5 h-3.5 text-zinc-400" />
          <span>Outreach &amp; Email Protocol</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Bulk Mail Sender &amp; Campaign Suite
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Deliver personalized multi-recipient cold outreach, notification batches, and dynamic email campaigns directly through verified Google Gmail API authorization.
        </p>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Config & Composition */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Step 1: Authentication Card */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white text-black flex items-center justify-center font-bold text-xs">
                  1
                </span>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Gmail Authorization &amp; Sender Profile
                </h2>
              </div>
              {currentUser && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Authenticated
                </span>
              )}
            </div>

            {currentUser ? (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#111111] border border-white/10">
                  <div className="flex items-center gap-3">
                    {currentUser.photoURL && !avatarError ? (
                      <img
                        src={currentUser.photoURL}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="w-10 h-10 rounded-full border border-white/10 object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-white text-black font-bold flex items-center justify-center text-sm shrink-0">
                        {(currentUser.displayName || currentUser.email || "U").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="font-semibold text-white text-sm">{currentUser.displayName || "Google Account"}</div>
                      <div className="text-xs text-zinc-400 font-mono">{currentUser.email}</div>
                    </div>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Disconnect</span>
                  </button>
                </div>

                {currentUser?.email && !currentUser.email.endsWith("@gmail.com") && !currentUser.email.endsWith("@googlemail.com") && !dismissDnsNotice && (
                  <div className="mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-start justify-between gap-2.5 text-xs text-amber-200">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-amber-300">Custom Domain DNS Check ({currentUser.email.split("@")[1]})</p>
                        </div>
                        <p className="text-[11px] text-amber-200/90 mt-1 leading-relaxed">
                          Ensure your domain DNS has Google's SPF TXT record: <code className="bg-black/40 px-1.5 py-0.5 rounded text-amber-100 font-mono select-all">v=spf1 include:_spf.google.com ~all</code> to prevent Gmail 550 delivery blocks. Once configured, you can dismiss this notice.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDismissDnsNotice(true)}
                      className="text-amber-400/60 hover:text-amber-200 text-xs px-1.5 py-0.5 rounded hover:bg-white/5 cursor-pointer shrink-0"
                      title="Dismiss notice"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Sign in with your Google account to send real personalized emails through the Gmail API, or try a simulation that sends no messages. Gmail sending limits apply; delivery to the inbox is not guaranteed.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleGoogleSignIn}
                    disabled={authLoading}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-medium transition-colors"
                  >
                    {authLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                    <span>Connect with Google Gmail</span>
                  </button>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    (Sandbox test mode enabled by default)
                  </span>
                </div>
                {authError && (
                  <div className="mt-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 space-y-2.5">
                    <div className="flex items-center gap-2 font-semibold text-rose-200">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>Firebase Authorization Required for Domain: {typeof window !== "undefined" ? window.location.hostname : "localhost"}</span>
                    </div>

                    <p className="text-zinc-300 leading-relaxed text-[11px]">
                      Firebase Auth requires your current domain (<code className="bg-white/10 text-white px-1 py-0.5 rounded font-mono font-bold">{typeof window !== "undefined" ? window.location.hostname : "localhost"}</code>) to be whitelisted in your Firebase Console project settings.
                    </p>

                    <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-1.5 text-[11px] text-zinc-300">
                      <div className="font-semibold text-white">How to fix in 30 seconds:</div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-rose-400 font-bold">1.</span>
                        <span>Open Firebase Console for project <strong className="text-white">mail-s3nder</strong>.</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-rose-400 font-bold">2.</span>
                        <span>Navigate to <strong className="text-white">Authentication → Settings tab → Authorized domains</strong>.</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-rose-400 font-bold">3.</span>
                        <span>Click <strong className="text-white">Add domain</strong> and enter: <code className="bg-white/10 text-white px-1 py-0.5 rounded font-mono">{typeof window !== "undefined" ? window.location.hostname : "localhost"}</code>.</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-rose-400 font-bold">4.</span>
                        <span>Save and retry clicking <strong>Connect with Google Gmail</strong>.</span>
                      </div>
                    </div>

                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <a
                        href="https://console.firebase.google.com/project/mail-s3nder/authentication/settings"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-medium transition-colors"
                      >
                        <span>Open Firebase Authorized Domains Settings</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError(null);
                          setCurrentUser({
                            displayName: "Sandbox Demo User",
                            email: "demo@toolout.online",
                            photoURL: null
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 font-medium transition-colors"
                      >
                        <Zap className="w-3 h-3 text-amber-400" />
                        <span>Continue in Sandbox Demo Mode</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-white/[0.06]">
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Display Sender Name
              </label>
              <input
                type="text"
                value={senderName}
                onChange={e => setSenderName(e.target.value)}
                placeholder="e.g. Mritunjay Kumar"
                className="w-full px-3.5 py-2 rounded-lg bg-[#111111] border border-white/10 text-white text-xs focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          {/* Step 2: Recipients List */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white text-black flex items-center justify-center font-bold text-xs">
                  2
                </span>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Target Recipients ({recipients.length})
                </h2>
              </div>
              <button
                onClick={downloadSampleCsv}
                className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <Download className="w-3 h-3" />
                <span>Sample CSV</span>
              </button>
            </div>

            {/* Switch mode */}
            <div className="flex gap-2">
              <button
                onClick={() => setActiveInputMode("upload")}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  activeInputMode === "upload" ? "bg-white text-black font-semibold" : "bg-white/5 text-zinc-400 hover:text-white"
                }`}
              >
                Upload CSV File
              </button>
              <button
                onClick={() => setActiveInputMode("paste")}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  activeInputMode === "paste" ? "bg-white text-black font-semibold" : "bg-white/5 text-zinc-400 hover:text-white"
                }`}
              >
                Paste CSV / Raw Text
              </button>
            </div>

            {activeInputMode === "upload" ? (
              <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                <Upload className="w-6 h-6 text-zinc-400 mb-2" />
                <span className="text-xs font-medium text-zinc-200 mb-1">
                  Upload CSV spreadsheet of contacts
                </span>
                <span className="text-[11px] text-zinc-500 font-mono">
                  Columns supported: email, name, company
                </span>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="space-y-2">
                <textarea
                  rows={4}
                  value={csvRawText}
                  onChange={e => setCsvRawText(e.target.value)}
                  placeholder={`email,name,company\nalex@corp.com,Alex,Acme\nsarah@io.com,Sarah,Stellar`}
                  className="w-full p-3 rounded-lg bg-[#111111] border border-white/10 font-mono text-xs text-white focus:outline-none focus:border-white/30"
                />
                <button
                  onClick={handleParsePasted}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-medium transition-colors"
                >
                  Parse Recipients
                </button>
              </div>
            )}

            {/* Recipients Pill List */}
            {recipients.length > 0 ? (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {recipients.slice(0, 10).map((r, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-[#111111] border border-white/10 text-xs font-mono">
                    <span className="text-white">{r.email}</span>
                    <span className="text-zinc-500 text-[11px]">{r.name ? `${r.name} @ ${r.company || "N/A"}` : ""}</span>
                  </div>
                ))}
                {recipients.length > 10 && (
                  <p className="text-[11px] text-zinc-500 text-center font-mono pt-1">
                    +{recipients.length - 10} more recipients parsed
                  </p>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#111111] border border-white/10 text-center">
                <p className="text-xs text-zinc-400">No recipients loaded yet.</p>
                <button
                  type="button"
                  onClick={() => setRecipients([
                    { email: "team@acme.org", name: "Jordan", company: "Acme Labs" },
                    { email: "lead@hypergrowth.io", name: "Taylor", company: "Hypergrowth Inc" },
                    { email: "contact@stellartech.dev", name: "Morgan", company: "StellarTech" }
                  ])}
                  className="mt-1.5 text-xs text-sky-400 hover:text-sky-300 font-semibold underline cursor-pointer"
                >
                  Load 3 Sample Contacts
                </button>
              </div>
            )}
          </div>

          {/* Step 3: Message Composer */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white text-black flex items-center justify-center font-bold text-xs">
                  3
                </span>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Dynamic Email Composition
                </h2>
              </div>
              <div className="flex items-center gap-1 text-[11px]">
                <span className="text-zinc-500">Insert tag:</span>
                {["{name}", "{company}", "{email}"].map(token => (
                  <button
                    key={token}
                    onClick={() => insertToken(token)}
                    className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-300 hover:text-white font-mono"
                  >
                    {token}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Email Subject Template</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g. Partnership inquiry for {company}"
                className="w-full px-3.5 py-2 rounded-lg bg-[#111111] border border-white/10 font-mono text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Body Content (Plaintext with Variables)
              </label>
              <textarea
                rows={9}
                value={body}
                onChange={e => setBody(e.target.value)}
                className="w-full p-3.5 rounded-lg bg-[#111111] border border-white/10 font-mono text-xs text-zinc-200 focus:outline-none focus:border-white/30 leading-relaxed"
              />
            </div>

            {/* Dispatch Throttling & Send Button */}
            <div className="pt-2 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <label className="text-xs text-zinc-400">Delay per email:</label>
                <select
                  value={delaySeconds}
                  onChange={e => setDelaySeconds(Number(e.target.value))}
                  className="px-2 py-1 rounded bg-[#111111] border border-white/10 text-xs text-white"
                >
                  <option value={0.5}>0.5 sec (Fast)</option>
                  <option value={1}>1.0 sec (Standard)</option>
                  <option value={2}>2.0 sec (Safe)</option>
                  <option value={5}>5.0 sec (High-volume anti-spam)</option>
                </select>
              </div>

              <button
                onClick={startBulkDispatch}
                disabled={isSending || recipients.length === 0}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 text-slate-950 text-xs font-bold shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99] cursor-pointer"
              >
                {isSending ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Transmitting Campaign...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send to {recipients.length} Recipients</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Live Simulation Preview & Progress Stream */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Live Rendered Preview */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-zinc-400" />
                <span>Live Recipient Preview (1st Contact)</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-zinc-400">
                {sampleRecipient.email}
              </span>
            </div>

            <div className="rounded-xl bg-[#111111] border border-white/10 p-4 text-xs space-y-3">
              <div className="border-b border-white/10 pb-2">
                <div className="text-[11px] text-zinc-500 font-mono">Subject:</div>
                <div className="font-semibold text-white text-sm mt-0.5">{previewSubject}</div>
              </div>

              <div>
                <div className="text-[11px] text-zinc-500 font-mono mb-1.5">Personalized Message Preview:</div>
                <div className="font-mono text-zinc-300 text-xs whitespace-pre-line leading-relaxed">
                  {previewBody}
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Transmission Radar */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-zinc-400" />
              <span>Transmission Radar &amp; Logs</span>
            </h3>

            {/* Progress metric */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Campaign Progress</span>
                <span className="text-white">
                  {progress.total > 0 ? Math.round(((progress.sent + progress.failed) / progress.total) * 100) : 0}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-300"
                  style={{
                    width: `${progress.total > 0 ? ((progress.sent + progress.failed) / progress.total) * 100 : 0}%`
                  }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-zinc-500">
                <span>Sent: <strong className="text-emerald-400">{progress.sent}</strong></span>
                <span>Failed: <strong className="text-rose-400">{progress.failed}</strong></span>
                <span>Total: <strong className="text-white">{progress.total}</strong></span>
              </div>
            </div>

            {/* Real-time Logs Console */}
            <div className="rounded-xl bg-[#070707] border border-white/10 p-3.5 min-h-[220px] max-h-[300px] overflow-y-auto font-mono text-[11px] space-y-2">
              {progress.logs.length === 0 ? (
                <div className="py-4">
                  <EmptyState
                    icon={<Mail className="w-6 h-6 text-sky-400" />}
                    badge="Dispatch Monitor"
                    title="Ready to Broadcast"
                    description="Upload your recipient list or load sample contacts, configure email template, and click Send to begin dispatch."
                  />
                </div>
              ) : (
                progress.logs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-zinc-600 shrink-0">[{log.timestamp}]</span>
                    <span className={log.success ? "text-emerald-400" : "text-rose-400"}>
                      {log.success ? "✓" : "✗"}
                    </span>
                    <span className="text-zinc-300 break-all">{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

    </div>
  );
}
