'use client';

import React, { useState, useEffect } from 'react';
import {
  Mail,
  Upload,
  Send,
  AlertCircle,
  RefreshCw,
  LogOut,
  Check,
  Download,
  Eye,
  Zap,
  ExternalLink,
  X,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import EmptyState from '@/components/EmptyState';
import { ToolShell } from '@/components/tool-shell';
import {
  signInWithGoogleForGmail,
  logoutFirebase,
  onUserAuthStateChanged,
} from '@/lib/firebase';
import {
  parseCsvContent,
  interpolateTemplate,
  buildRawEmail,
  sendViaGmailApi,
  delay,
  type Recipient,
  type SendStatusProgress,
} from '@/lib/bulkMailCore';

const SAMPLE_CSV = `email,name,company
alex@example.com,Alex,Acme Corp
sarah@innovate.io,Sarah,Innovate Labs
david@techflow.dev,David,TechFlow Studios`;

export default function BulkMailerPage() {
  // Auth state
  const [currentUser, setCurrentUser] = useState<{
    displayName?: string | null;
    email?: string | null;
    photoURL?: string | null;
  } | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(
    null
  );
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [dismissDnsNotice, setDismissDnsNotice] = useState(false);

  // Campaign state
  const [senderName, setSenderName] = useState('Mritunjay Kumar');
  const [subject, setSubject] = useState('Excited to connect with {company}!');
  const [body, setBody] = useState(`Hi {name},

I came across {company} and was genuinely impressed by your team's focus on software craftsmanship.

I am a Full Stack Developer & AI Engineer specializing in React 19, TypeScript, and high-performance web systems. I'd love to share some ideas on how we could accelerate your product roadmap.

Would you be open to a brief 10-minute introductory conversation this week?

Best regards,
Mritunjay Kumar
Lead Architect · https://mritify.online`);

  // Recipients
  const [recipients, setRecipients] = useState<Recipient[]>([
    { email: 'team@acme.org', name: 'Jordan', company: 'Acme Labs' },
    {
      email: 'lead@hypergrowth.io',
      name: 'Taylor',
      company: 'Hypergrowth Inc',
    },
    {
      email: 'contact@stellartech.dev',
      name: 'Morgan',
      company: 'StellarTech',
    },
  ]);
  const [csvRawText, setCsvRawText] = useState('');
  const [activeInputMode, setActiveInputMode] = useState<'upload' | 'paste'>(
    'upload'
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  // Dispatch Controls
  const [delaySeconds, setDelaySeconds] = useState(1);
  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState<SendStatusProgress>({
    total: 0,
    sent: 0,
    failed: 0,
    inProgress: false,
    currentEmail: '',
    logs: [],
  });

  // Track Firebase Auth
  useEffect(() => {
    const unsubscribe = onUserAuthStateChanged((user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Handle Google Login
  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const { user, googleAccessToken: token } =
        await signInWithGoogleForGmail();
      setCurrentUser(user);
      setGoogleAccessToken(token);
      if (user.displayName) setSenderName(user.displayName);
    } catch (err: unknown) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Failed to authenticate with Google Gmail API'
      );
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
    reader.onload = (event) => {
      const content = String(event.target?.result || '');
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
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'recipients_sample.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Insert token into body
  const insertToken = (token: string) => {
    setBody((prev) => `${prev} ${token} `);
  };

  // Execute bulk send
  const startBulkDispatch = async () => {
    if (recipients.length === 0) return;
    if (!subject.trim() || !body.trim()) {
      setValidationError(
        'Please specify a valid subject and email message body.'
      );
      return;
    }
    setValidationError(null);

    setIsSending(true);
    const newProgress: SendStatusProgress = {
      total: recipients.length,
      sent: 0,
      failed: 0,
      inProgress: true,
      currentEmail: '',
      logs: [],
    };
    setProgress(newProgress);

    const token = googleAccessToken;
    const fromEmail = currentUser?.email || 'sender@toolout.online';

    for (let i = 0; i < recipients.length; i++) {
      const recipient = recipients[i];
      newProgress.currentEmail = recipient.email;

      const personalizedSubject = interpolateTemplate(subject, recipient);
      const personalizedBody = interpolateTemplate(body, recipient).replace(
        /\n/g,
        '<br />'
      );

      try {
        if (token) {
          const rawMime = buildRawEmail({
            to: recipient.email,
            fromName: senderName,
            fromEmail: fromEmail,
            subject: personalizedSubject,
            html: personalizedBody,
          });
          await sendViaGmailApi({ accessToken: token, rawEmail: rawMime });
        } else {
          await delay(800);
        }

        newProgress.sent += 1;
        newProgress.logs.unshift({
          email: recipient.email,
          success: true,
          message: `Delivered to ${recipient.email} (${
            recipient.name || 'Recipient'
          })`,
          timestamp: new Date().toLocaleTimeString(),
        });
      } catch (err: unknown) {
        newProgress.failed += 1;
        newProgress.logs.unshift({
          email: recipient.email,
          success: false,
          message: `Delivery failed: ${
            err instanceof Error ? err.message : 'Unknown error'
          }`,
          timestamp: new Date().toLocaleTimeString(),
        });
      }

      setProgress({ ...newProgress });

      if (i < recipients.length - 1) {
        await delay(delaySeconds * 1000);
      }
    }

    newProgress.inProgress = false;
    setProgress({ ...newProgress });
    setIsSending(false);

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  // Preview sample for first recipient
  const sampleRecipient = recipients[0] || {
    email: 'sample@company.com',
    name: 'Alex',
    company: 'Acme Labs',
  };
  const previewSubject = interpolateTemplate(subject, sampleRecipient);
  const previewBody = interpolateTemplate(body, sampleRecipient);

  const progressPct =
    progress.total > 0
      ? Math.round(((progress.sent + progress.failed) / progress.total) * 100)
      : 0;

  const currentHostname =
    typeof window !== 'undefined' ? window.location.hostname : 'localhost';

  return (
    <ToolShell
      breadcrumbs={[
        { label: 'Outreach', href: '/tools' },
        { label: 'Bulk Mailer' },
      ]}
      eyebrow="OUTREACH TOOL · GMAIL CAMPAIGN SUITE"
      title="Bulk Mailer & Campaign Suite."
      italicTitleWord="Campaign"
      description="Deliver personalized multi-recipient outreach and notification batches with CSV template variables directly through Google's official Gmail API."
      processingMode="server"
      trustItems={['Official Gmail OAuth2', 'Sandbox test mode', 'Free to use']}
      workspace={
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Config & Composition */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            {/* Step 1: Authentication Card */}
            <div
              className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-7 h-7 rounded-lg bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center font-mono font-bold text-xs shrink-0"
                    style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
                  >
                    1
                  </span>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                    Gmail Authorization &amp; Sender Profile
                  </h2>
                </div>
                {currentUser && (
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md bg-[var(--success-soft)] border border-[var(--success)]/30 text-[var(--success)] inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--success)]" />
                    <span>Authenticated</span>
                  </span>
                )}
              </div>

              {currentUser ? (
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)]">
                    <div className="flex items-center gap-3 min-w-0">
                      {currentUser.photoURL && !avatarError ? (
                        <img
                          src={currentUser.photoURL}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarError(true)}
                          className="w-10 h-10 rounded-full border-[1.5px] border-[var(--border)] object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[var(--art-sage)] border-[1.5px] border-[var(--border)] text-[var(--text)] font-bold flex items-center justify-center text-sm shrink-0">
                          {(
                            currentUser.displayName ||
                            currentUser.email ||
                            'U'
                          )
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--text)] text-sm truncate">
                          {currentUser.displayName || 'Google Account'}
                        </div>
                        <div className="text-xs text-[var(--text-2)] font-mono truncate">
                          {currentUser.email}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Disconnect</span>
                    </button>
                  </div>

                  {currentUser?.email &&
                    !currentUser.email.endsWith('@gmail.com') &&
                    !currentUser.email.endsWith('@googlemail.com') &&
                    !dismissDnsNotice && (
                      <div className="mt-3 p-3.5 rounded-xl bg-[var(--warning-soft)] border-[1.5px] border-[var(--warning)]/40 flex items-start justify-between gap-2.5 text-xs text-[var(--text)]">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <AlertCircle
                            className="w-4 h-4 shrink-0 text-[var(--warning)] mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-[var(--text)]">
                              Custom Domain DNS Check (
                              {currentUser.email.split('@')[1]})
                            </p>
                            <p className="text-xs text-[var(--text-2)] mt-1 leading-relaxed">
                              Ensure your domain DNS has Google&apos;s SPF TXT record:{' '}
                              <code className="bg-[var(--surface)] border border-[var(--border-soft)] px-1.5 py-0.5 rounded text-[var(--text)] font-mono select-all">
                                v=spf1 include:_spf.google.com ~all
                              </code>{' '}
                              to prevent Gmail 550 delivery blocks.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDismissDnsNotice(true)}
                          className="p-1 rounded-lg text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface)] cursor-pointer shrink-0"
                          title="Dismiss notice"
                          aria-label="Dismiss DNS notice"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-[var(--text-2)] leading-relaxed">
                    Sign in with your Google account to send real personalized emails through the Gmail API, or run a simulation that sends no messages. Gmail sending limits apply; inbox placement is not guaranteed.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={authLoading}
                      className="editorial-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {authLoading ? (
                        <RefreshCw
                          className="w-3.5 h-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>Connect with Google Gmail</span>
                    </button>
                    <span className="text-xs text-[var(--text-3)] font-mono">
                      (Sandbox test mode enabled by default)
                    </span>
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="mt-3 p-4 rounded-xl bg-[var(--danger-soft)] border-[1.5px] border-[var(--danger)]/40 text-xs text-[var(--text)] space-y-2.5"
                    >
                      <div className="flex items-center gap-2 font-bold text-[var(--danger)]">
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          Firebase Authorization Required for Domain:{' '}
                          {currentHostname}
                        </span>
                      </div>

                      <p className="text-[var(--text-2)] leading-relaxed text-xs">
                        Firebase Auth requires your current domain (
                        <code className="bg-[var(--surface)] border border-[var(--border-soft)] text-[var(--text)] px-1.5 py-0.5 rounded font-mono font-bold">
                          {currentHostname}
                        </code>
                        ) to be listed in your Firebase Console Authorized domains.
                      </p>

                      <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border-soft)] space-y-1.5 text-xs text-[var(--text-2)]">
                        <div className="font-bold text-[var(--text)]">
                          How to fix in 30 seconds:
                        </div>
                        <div className="flex items-start gap-1.5">
                          <span className="text-[var(--accent)] font-bold">1.</span>
                          <span>
                            Open Firebase Console for project{' '}
                            <strong className="text-[var(--text)]">mail-s3nder</strong>.
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <span className="text-[var(--accent)] font-bold">2.</span>
                          <span>
                            Navigate to{' '}
                            <strong className="text-[var(--text)]">
                              Authentication → Settings tab → Authorized domains
                            </strong>
                            .
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <span className="text-[var(--accent)] font-bold">3.</span>
                          <span>
                            Click <strong className="text-[var(--text)]">Add domain</strong> and enter:{' '}
                            <code className="bg-[var(--surface-2)] text-[var(--text)] px-1.5 py-0.5 rounded font-mono">
                              {currentHostname}
                            </code>
                            .
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <span className="text-[var(--accent)] font-bold">4.</span>
                          <span>
                            Save and retry clicking{' '}
                            <strong className="text-[var(--text)]">
                              Connect with Google Gmail
                            </strong>
                            .
                          </span>
                        </div>
                      </div>

                      <div className="pt-1 flex flex-wrap items-center gap-3">
                        <a
                          href="https://console.firebase.google.com/project/mail-s3nder/authentication/settings"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold no-underline"
                        >
                          <span>Open Firebase Authorized Domains</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthError(null);
                            setCurrentUser({
                              displayName: 'Sandbox Demo User',
                              email: 'demo@toolout.online',
                              photoURL: null,
                            });
                          }}
                          className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          <Zap className="w-3.5 h-3.5 text-[var(--warning)]" aria-hidden="true" />
                          <span>Continue in Sandbox Demo Mode</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-[var(--border-soft)]">
                <label
                  htmlFor="bm-sender-name"
                  className="block text-xs font-semibold text-[var(--text-2)] mb-1.5"
                >
                  Display Sender Name
                </label>
                <input
                  id="bm-sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="e.g. Mritunjay Kumar"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border-soft)] focus:border-[var(--border)] text-[var(--text)] text-xs focus:outline-none"
                />
              </div>
            </div>

            {/* Step 2: Recipients List */}
            <div
              className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-7 h-7 rounded-lg bg-[var(--art-sage)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center font-mono font-bold text-xs shrink-0"
                    style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
                  >
                    2
                  </span>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                    Target Recipients ({recipients.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={downloadSampleCsv}
                  className="theme-link text-xs font-semibold inline-flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sample CSV</span>
                </button>
              </div>

              {/* Switch mode */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveInputMode('upload')}
                  aria-pressed={activeInputMode === 'upload'}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border-[1.5px] transition-colors cursor-pointer ${
                    activeInputMode === 'upload'
                      ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--border)]'
                      : 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  Upload CSV File
                </button>
                <button
                  type="button"
                  onClick={() => setActiveInputMode('paste')}
                  aria-pressed={activeInputMode === 'paste'}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border-[1.5px] transition-colors cursor-pointer ${
                    activeInputMode === 'paste'
                      ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--border)]'
                      : 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  Paste CSV / Raw Text
                </button>
              </div>

              {activeInputMode === 'upload' ? (
                <label className="border-[1.5px] border-dashed border-[var(--border)] rounded-xl bg-[var(--surface-2)] p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[var(--input)] transition-colors">
                  <Upload className="w-6 h-6 text-[var(--accent)] mb-2" aria-hidden="true" />
                  <span className="text-xs font-semibold text-[var(--text)] mb-1">
                    Upload CSV spreadsheet of contacts
                  </span>
                  <span className="text-xs text-[var(--text-3)] font-mono">
                    Columns supported: email, name, company
                  </span>
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="space-y-2.5">
                  <textarea
                    rows={4}
                    aria-label="Paste CSV contacts"
                    value={csvRawText}
                    onChange={(e) => setCsvRawText(e.target.value)}
                    placeholder={`email,name,company\nalex@corp.com,Alex,Acme\nsarah@io.com,Sarah,Stellar`}
                    className="w-full p-3.5 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border-soft)] focus:border-[var(--border)] font-mono text-xs text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleParsePasted}
                    className="editorial-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Parse Recipients
                  </button>
                </div>
              )}

              {/* Recipients Pill List */}
              {recipients.length > 0 ? (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {recipients.slice(0, 10).map((r, i) => (
                    <div
                      key={i}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] text-xs font-mono"
                    >
                      <span className="text-[var(--text)] font-medium">
                        {r.email}
                      </span>
                      <span className="text-[var(--text-3)] text-xs">
                        {r.name ? `${r.name} @ ${r.company || 'N/A'}` : ''}
                      </span>
                    </div>
                  ))}
                  {recipients.length > 10 && (
                    <p className="text-xs text-[var(--text-3)] text-center font-mono pt-1">
                      +{recipients.length - 10} more recipients parsed
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] text-center">
                  <p className="text-xs text-[var(--text-2)]">
                    No recipients loaded yet.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setRecipients([
                        {
                          email: 'team@acme.org',
                          name: 'Jordan',
                          company: 'Acme Labs',
                        },
                        {
                          email: 'lead@hypergrowth.io',
                          name: 'Taylor',
                          company: 'Hypergrowth Inc',
                        },
                        {
                          email: 'contact@stellartech.dev',
                          name: 'Morgan',
                          company: 'StellarTech',
                        },
                      ])
                    }
                    className="theme-link mt-1.5 text-xs font-semibold cursor-pointer bg-transparent border-0 p-0"
                  >
                    Load 3 Sample Contacts
                  </button>
                </div>
              )}
            </div>

            {/* Step 3: Message Composer */}
            <div
              className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-7 h-7 rounded-lg bg-[var(--art-blush)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center font-mono font-bold text-xs shrink-0"
                    style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
                  >
                    3
                  </span>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                    Dynamic Email Composition
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-[var(--text-3)] font-medium">
                    Insert tag:
                  </span>
                  {['{name}', '{company}', '{email}'].map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => insertToken(token)}
                      className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border-soft)] hover:border-[var(--border)] text-[var(--text)] font-mono text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {token}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="bm-subject"
                  className="block text-xs font-semibold text-[var(--text-2)] mb-1.5"
                >
                  Email Subject Template
                </label>
                <input
                  id="bm-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Partnership inquiry for {company}"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border-soft)] focus:border-[var(--border)] font-mono text-xs text-[var(--text)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="bm-body"
                  className="block text-xs font-semibold text-[var(--text-2)] mb-1.5"
                >
                  Body Content (Plaintext with Variables)
                </label>
                <textarea
                  id="bm-body"
                  rows={9}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border-soft)] focus:border-[var(--border)] font-mono text-xs text-[var(--text)] focus:outline-none leading-relaxed"
                />
              </div>

              {validationError && (
                <p
                  role="alert"
                  className="rounded-xl border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--danger)]"
                >
                  {validationError}
                </p>
              )}

              {/* Dispatch Throttling & Send Button */}
              <div className="pt-3 border-t border-[var(--border-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="bm-delay"
                    className="text-xs font-semibold text-[var(--text-2)]"
                  >
                    Delay per email:
                  </label>
                  <select
                    id="bm-delay"
                    value={delaySeconds}
                    onChange={(e) => setDelaySeconds(Number(e.target.value))}
                    className="px-3 py-1.5 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[var(--border)]"
                  >
                    <option value={0.5}>0.5 sec (Fast)</option>
                    <option value={1}>1.0 sec (Standard)</option>
                    <option value={2}>2.0 sec (Safe)</option>
                    <option value={5}>5.0 sec (High-volume anti-spam)</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={startBulkDispatch}
                  disabled={isSending || recipients.length === 0}
                  className="editorial-btn-primary inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  {isSending ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Transmitting Campaign...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Send to {recipients.length} Recipients</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Simulation Preview & Progress Stream */}
          <div className="lg:col-span-5 space-y-6 min-w-0 lg:sticky lg:top-24">
            {/* Live Rendered Preview */}
            <div
              className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)] flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Live Recipient Preview</span>
                </span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-md bg-[var(--surface-2)] border border-[var(--border-soft)] text-[var(--text-2)]">
                  {sampleRecipient.email}
                </span>
              </div>

              <div className="rounded-xl bg-[var(--input)] border border-[var(--border-soft)] p-4 text-xs space-y-3">
                <div className="border-b border-[var(--border-soft)] pb-2.5">
                  <div className="text-xs text-[var(--text-3)] font-mono">
                    Subject:
                  </div>
                  <div className="font-bold text-[var(--text)] text-sm mt-0.5">
                    {previewSubject}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-[var(--text-3)] font-mono mb-1.5">
                    Personalized Message Preview:
                  </div>
                  <div className="font-mono text-[var(--text-2)] text-xs whitespace-pre-line leading-relaxed">
                    {previewBody}
                  </div>
                </div>
              </div>
            </div>

            {/* Real-time Transmission Radar */}
            <div
              className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text)] flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Transmission Radar &amp; Logs</span>
              </h3>

              {/* Progress metric */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[var(--text-2)]">
                    Campaign Progress
                  </span>
                  <span className="text-[var(--text)] font-bold">
                    {progressPct}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[var(--surface-2)] border border-[var(--border-soft)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs font-mono text-[var(--text-2)]">
                  <span>
                    Sent:{' '}
                    <strong className="text-[var(--success)]">
                      {progress.sent}
                    </strong>
                  </span>
                  <span>
                    Failed:{' '}
                    <strong className="text-[var(--danger)]">
                      {progress.failed}
                    </strong>
                  </span>
                  <span>
                    Total:{' '}
                    <strong className="text-[var(--text)]">
                      {progress.total}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Real-time Logs Console */}
              <div
                aria-live="polite"
                className="rounded-xl bg-[var(--input)] border border-[var(--border-soft)] p-3.5 min-h-[220px] max-h-[300px] overflow-y-auto font-mono text-xs space-y-2"
              >
                {progress.logs.length === 0 ? (
                  <EmptyState
                    icon={<Mail className="w-6 h-6 text-[var(--text)]" />}
                    badge="Dispatch Monitor"
                    title="Ready to Broadcast"
                    description="Upload your recipient list or load sample contacts, configure email template, and click Send to begin dispatch."
                  />
                ) : (
                  progress.logs.map((log, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="text-[var(--text-3)] shrink-0">
                        [{log.timestamp}]
                      </span>
                      {log.success ? (
                        <Check
                          className="w-3.5 h-3.5 text-[var(--success)] shrink-0 mt-0.5"
                          aria-label="Success"
                        />
                      ) : (
                        <X
                          className="w-3.5 h-3.5 text-[var(--danger)] shrink-0 mt-0.5"
                          aria-label="Failed"
                        />
                      )}
                      <span className="text-[var(--text)] break-all">
                        {log.message}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-2 border-t border-[var(--border-soft)] flex items-center gap-1.5 text-xs text-[var(--text-3)]">
                <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                <span>
                  {googleAccessToken
                    ? 'Connected to live Gmail API dispatch'
                    : 'Running in safe sandbox simulation (no emails sent)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Personalized Outreach via Official Gmail OAuth2"
      whyUseIntro="Merge CSV contact lists into personalized email templates, inspect exact rendered output for your first recipient, and dispatch throttled batches directly through Google OAuth2."
      whyUseFeatures={[
        {
          title: 'CSV Mail Merge Variables',
          description:
            'Upload a .csv file or paste raw contact rows with email, name, and company columns, then interpolate {name}, {company}, and {email} dynamically.',
        },
        {
          title: 'Safe Sandbox & OAuth2 Dispatch',
          description:
            'Test campaign pacing and formatting in Sandbox mode without sending real mail, or authenticate with Google Gmail API for live delivery.',
        },
        {
          title: 'Throttled Batch Transmission',
          description:
            'Configure per-email delays from 0.5s to 5s and watch live progress, per-recipient delivery logs, and SPF DNS guidance.',
        },
      ]}
      idealWorkflowsTitle="Ideal Outreach & Notification Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Founder & Job Seeker Cold Outreach',
          description:
            'Personalize introductory emails by recipient name and company without exposing other contacts in CC or BCC fields.',
        },
        {
          title: 'Event & Workshop Reminders',
          description:
            'Upload attendee CSV lists and send individualized schedule reminders with controlled delays between sends.',
        },
        {
          title: 'Template & Merge Verification',
          description:
            'Verify subject lines and body tags against real contact rows in Sandbox mode before authorizing Gmail transmission.',
        },
      ]}
      faqs={[
        {
          question: 'How does Bulk Mailer send emails?',
          answer:
            "When you connect your Google account, emails are sent individually through Google's official Gmail API using your authorized OAuth2 access token. Without signing in, the dispatch runs in Sandbox test mode and simulates delivery without sending real messages.",
        },
        {
          question: 'What CSV columns are supported?',
          answer:
            'Include email, name, and company headers in your CSV file or pasted text. You can insert {email}, {name}, and {company} placeholders into both the subject line and message body.',
        },
        {
          question: 'Are there daily sending limits?',
          answer:
            'Yes. Google enforces daily sending quotas on standard Gmail and Google Workspace accounts. Using a 1–5 second delay between sends helps respect rate limits.',
        },
      ]}
      relatedToolIds={['ai-humanizer', 'word-counter', 'link-shortener']}
    />
  );
}
