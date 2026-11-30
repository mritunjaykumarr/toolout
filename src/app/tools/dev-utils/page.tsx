"use client";

import { useState, useEffect } from "react";
import {
  Copy,
  Check,
  Terminal,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Fingerprint,
  Binary,
  Hash,
} from "lucide-react";
import { ToolShell, ModeTabs } from "@/components/tool-shell";

type DevTab = "uuid" | "base64" | "hash";

export default function DevUtilsPage() {
  const [activeTab, setActiveTab] = useState<DevTab>("uuid");

  // UUID State
  const [uuidCount, setUuidCount] = useState(5);
  const [uuids, setUuids] = useState<string[]>([]);
  const [copiedUuid, setCopiedUuid] = useState<string | null>(null);

  // Base64 State
  const [b64Input, setB64Input] = useState("Hello from ToolOut Suite!");
  const [b64Mode, setB64Mode] = useState<"encode" | "decode">("encode");
  const [b64Output, setB64Output] = useState("");
  const [b64Error, setB64Error] = useState<string | null>(null);
  const [copiedB64, setCopiedB64] = useState(false);

  // Hash State
  const [hashInput, setHashInput] = useState("ToolOut Security Hash");
  const [sha256Hash, setSha256Hash] = useState("");
  const [copiedHash, setCopiedHash] = useState(false);

  const generateUuids = (count: number) => {
    const list: string[] = [];
    for (let i = 0; i < count; i++) {
      list.push(crypto.randomUUID());
    }
    setUuids(list);
  };

  const processBase64 = (text: string, mode: "encode" | "decode") => {
    try {
      setB64Error(null);
      if (mode === "encode") {
        const bytes = new TextEncoder().encode(text);
        let binary = "";
        for (let i = 0; i < bytes.length; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        setB64Output(btoa(binary));
      } else {
        const binary = atob(text.trim());
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        setB64Output(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
      }
    } catch {
      setB64Output("");
      setB64Error(
        mode === "decode"
          ? "Invalid Base64 string or non-UTF-8 byte sequence."
          : "Unable to encode the provided input text."
      );
    }
  };

  const calculateSha256 = async (str: string) => {
    try {
      const buffer = new TextEncoder().encode(str);
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const hashArray = Array.from(new Uint8Array(digest));
      const hex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
      setSha256Hash(hex);
    } catch {
      setSha256Hash("");
    }
  };

  useEffect(() => {
    generateUuids(5);
    processBase64("Hello from ToolOut Suite!", "encode");
    calculateSha256("ToolOut Security Hash");
  }, []);

  const copyText = (text: string, onDone: () => void) => {
    navigator.clipboard.writeText(text);
    onDone();
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: "Utilities", href: "/tools" },
        { label: "Developer Utilities" },
      ]}
      eyebrow="CORE ENGINEERING · CRYPTO & ENCODING"
      title="Developer Micro-Utilities Suite."
      italicTitleWord="Suite."
      description="Generate RFC 4122 UUID v4 identifiers in batches, encode and decode Base64 strings, and compute SHA-256 hashes locally in your browser."
      processingMode="client"
      modeTabs={
        <ModeTabs
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as DevTab)}
          helperText="100% browser-local Web Crypto API"
          tabs={[
            {
              id: "uuid",
              label: "UUID v4 Generator",
              icon: <Fingerprint className="w-4 h-4" aria-hidden="true" />,
            },
            {
              id: "base64",
              label: "Base64 Encoder / Decoder",
              icon: <Binary className="w-4 h-4" aria-hidden="true" />,
            },
            {
              id: "hash",
              label: "SHA-256 Hash Tool",
              icon: <Hash className="w-4 h-4" aria-hidden="true" />,
            },
          ]}
        />
      }
      workspace={
        <div className="space-y-4">
          {/* Tab 1: UUID v4 Batch Generator */}
          {activeTab === "uuid" && (
            <div className="editorial-framed-workspace">
              <div className="editorial-pane-toolbar">
                <div className="flex items-center gap-2 min-w-0">
                  <Terminal className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-[var(--text)] truncate">
                    Batch UUID v4 Identifiers
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2 ml-auto">
                  <label htmlFor="uuid-count-select" className="sr-only">
                    Number of UUIDs
                  </label>
                  <select
                    id="uuid-count-select"
                    value={uuidCount}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setUuidCount(val);
                      generateUuids(val);
                    }}
                    className="h-9 px-3 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border)] text-[13px] font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] cursor-pointer"
                  >
                    <option value={1}>1 UUID</option>
                    <option value={5}>5 UUIDs</option>
                    <option value={10}>10 UUIDs</option>
                    <option value={25}>25 UUIDs</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => generateUuids(uuidCount)}
                    className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Regenerate</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(uuids.join("\n"), () => {
                        setCopiedUuid("all");
                        setTimeout(() => setCopiedUuid(null), 2000);
                      })
                    }
                    className="editorial-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer"
                  >
                    {copiedUuid === "all" ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>All Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy All</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-6 bg-[var(--input)] space-y-2.5">
                {uuids.map((id, index) => (
                  <div
                    key={`${id}-${index}`}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border-soft)] hover:border-[var(--border)] transition-colors min-w-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[var(--text-3)] select-none shrink-0 w-5 text-right">
                        {index + 1}.
                      </span>
                      <span className="font-mono text-[13px] sm:text-sm text-[var(--text)] break-all select-all">
                        {id}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(id, () => {
                          setCopiedUuid(id);
                          setTimeout(() => setCopiedUuid(null), 1500);
                        })
                      }
                      aria-label={`Copy UUID ${id}`}
                      className="editorial-btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      {copiedUuid === id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>

              <div className="editorial-pane-status">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                  <span>{uuids.length} RFC 4122 v4 identifiers generated</span>
                </span>
                <span className="font-mono text-xs text-[var(--text-3)]">
                  crypto.randomUUID() · 122 bits entropy
                </span>
              </div>
            </div>
          )}

          {/* Tab 2: Base64 Encoder / Decoder */}
          {activeTab === "base64" && (
            <div className="editorial-framed-workspace">
              <div className="grid grid-cols-1 lg:grid-cols-2 divide-y-[1.5px] lg:divide-y-0 lg:divide-x-[1.5px] divide-[var(--border)] min-w-0">
                {/* Input Pane */}
                <div className="flex flex-col min-w-0">
                  <div className="editorial-pane-toolbar">
                    <span className="text-sm font-semibold text-[var(--text)]">
                      {b64Mode === "encode" ? "Plain Text Input" : "Base64 Input"}
                    </span>
                    <div
                      role="tablist"
                      aria-label="Base64 conversion direction"
                      className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] ml-auto"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={b64Mode === "encode"}
                        onClick={() => {
                          setB64Mode("encode");
                          processBase64(b64Input, "encode");
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          b64Mode === "encode"
                            ? "bg-[var(--accent)] text-[var(--accent-text-on)] border border-[var(--border)] shadow-[1px_1px_0_var(--shadow-hard)]"
                            : "text-[var(--text-2)] hover:text-[var(--text)]"
                        }`}
                      >
                        Encode
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={b64Mode === "decode"}
                        onClick={() => {
                          setB64Mode("decode");
                          processBase64(b64Input, "decode");
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          b64Mode === "decode"
                            ? "bg-[var(--accent)] text-[var(--accent-text-on)] border border-[var(--border)] shadow-[1px_1px_0_var(--shadow-hard)]"
                            : "text-[var(--text-2)] hover:text-[var(--text)]"
                        }`}
                      >
                        Decode
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 bg-[var(--input)] p-4 sm:p-5">
                    <label htmlFor="b64-input" className="sr-only">
                      Input String ({b64Mode === "encode" ? "Plain text" : "Base64 string"})
                    </label>
                    <textarea
                      id="b64-input"
                      rows={8}
                      value={b64Input}
                      onChange={(e) => {
                        setB64Input(e.target.value);
                        processBase64(e.target.value, b64Mode);
                      }}
                      placeholder={
                        b64Mode === "encode"
                          ? "Enter UTF-8 text to encode into Base64..."
                          : "Paste Base64 string to decode back to plain text..."
                      }
                      className="w-full h-full min-h-[240px] bg-transparent text-[var(--text)] placeholder:text-[var(--text-3)] font-mono text-[13px] leading-relaxed outline-none resize-y border-0"
                    />
                  </div>

                  <div className="editorial-pane-status">
                    <span className="font-mono text-xs text-[var(--text-2)]">
                      {b64Input.length} characters
                    </span>
                    {b64Input && (
                      <button
                        type="button"
                        onClick={() => {
                          setB64Input("");
                          processBase64("", b64Mode);
                        }}
                        className="theme-link text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Output Pane */}
                <div className="flex flex-col min-w-0">
                  <div className="editorial-pane-toolbar">
                    <span className="text-sm font-semibold text-[var(--text)]">
                      {b64Mode === "encode" ? "Base64 Output" : "Decoded Text Output"}
                    </span>
                    <button
                      type="button"
                      disabled={!b64Output || Boolean(b64Error)}
                      onClick={() =>
                        copyText(b64Output, () => {
                          setCopiedB64(true);
                          setTimeout(() => setCopiedB64(false), 2000);
                        })
                      }
                      className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ml-auto"
                    >
                      {copiedB64 ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Result</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex-1 bg-[var(--input)] p-4 sm:p-5 overflow-auto min-h-[240px]">
                    {b64Error ? (
                      <div
                        role="alert"
                        className="p-4 rounded-xl bg-[var(--danger-soft)] border-[1.5px] border-[var(--danger)] text-[var(--danger)] flex items-start gap-2.5 text-sm font-medium"
                      >
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{b64Error}</span>
                      </div>
                    ) : (
                      <pre className="m-0 font-mono text-[13px] leading-relaxed text-[var(--text)] break-all whitespace-pre-wrap select-all">
                        <code>{b64Output || "Result will appear here..."}</code>
                      </pre>
                    )}
                  </div>

                  <div className="editorial-pane-status">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                      <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                      <span>UTF-8 safe Base64</span>
                    </span>
                    <span className="font-mono text-xs text-[var(--text-3)]">
                      {b64Output.length} chars output
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: SHA-256 Hash Tool */}
          {activeTab === "hash" && (
            <div className="editorial-framed-workspace">
              <div className="grid grid-cols-1 lg:grid-cols-2 divide-y-[1.5px] lg:divide-y-0 lg:divide-x-[1.5px] divide-[var(--border)] min-w-0">
                {/* Input Pane */}
                <div className="flex flex-col min-w-0">
                  <div className="editorial-pane-toolbar">
                    <span className="text-sm font-semibold text-[var(--text)]">
                      Input Text or Payload
                    </span>
                    {hashInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setHashInput("");
                          calculateSha256("");
                        }}
                        className="theme-link text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer ml-auto"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="flex-1 bg-[var(--input)] p-4 sm:p-5">
                    <label htmlFor="sha256-input" className="sr-only">
                      Input Text or Payload for SHA-256 Hashing
                    </label>
                    <textarea
                      id="sha256-input"
                      rows={8}
                      value={hashInput}
                      onChange={(e) => {
                        setHashInput(e.target.value);
                        calculateSha256(e.target.value);
                      }}
                      placeholder="Enter text or payload to compute SHA-256 digest..."
                      className="w-full h-full min-h-[240px] bg-transparent text-[var(--text)] placeholder:text-[var(--text-3)] font-mono text-[13px] leading-relaxed outline-none resize-y border-0"
                    />
                  </div>

                  <div className="editorial-pane-status">
                    <span className="font-mono text-xs text-[var(--text-2)]">
                      {new TextEncoder().encode(hashInput).length} UTF-8 bytes
                    </span>
                    <span className="font-mono text-xs text-[var(--text-3)]">
                      Live digest on keystroke
                    </span>
                  </div>
                </div>

                {/* Output Pane */}
                <div className="flex flex-col min-w-0">
                  <div className="editorial-pane-toolbar">
                    <span className="text-sm font-semibold text-[var(--text)]">
                      Calculated SHA-256 Digest (Hex)
                    </span>
                    <button
                      type="button"
                      disabled={!sha256Hash}
                      onClick={() =>
                        copyText(sha256Hash, () => {
                          setCopiedHash(true);
                          setTimeout(() => setCopiedHash(false), 2000);
                        })
                      }
                      className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ml-auto"
                    >
                      {copiedHash ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Hash</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex-1 bg-[var(--input)] p-4 sm:p-6 flex flex-col justify-center min-h-[240px]">
                    <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-2.5">
                      <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--text-3)] block">
                        64-Character Hexadecimal Fingerprint
                      </span>
                      <pre className="m-0 font-mono text-sm leading-relaxed text-[var(--text)] break-all whitespace-pre-wrap select-all">
                        <code>{sha256Hash}</code>
                      </pre>
                    </div>
                  </div>

                  <div className="editorial-pane-status">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                      <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                      <span>crypto.subtle.digest(&quot;SHA-256&quot;)</span>
                    </span>
                    <span className="font-mono text-xs text-[var(--text-3)]">
                      256-bit · 64 hex chars
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      }
      whyUseTitle="Understanding Essential Developer Utilities"
      whyUseIntro="Modern application development frequently requires quick transformations between data formats, unique identifier allocation, and cryptographic verification. ToolOut's Developer Utilities suite runs 100% locally in your client environment, ensuring sensitive API payloads, tokens, and credentials remain private."
      whyUseFeatures={[
        {
          title: "RFC 4122 UUID v4",
          description:
            "Universally Unique Identifiers (UUIDs) provide 128-bit values structured as 32 hexadecimal digits separated by four hyphens. Version 4 relies on cryptographic random number generation to provide virtually collision-free primary keys across distributed microservices.",
        },
        {
          title: "Base64 Encode & Decode",
          description:
            "Base64 translates raw binary bytes into a standardized set of 64 printable ASCII characters (A-Z, a-z, 0-9, +, /). It enables safe transmission of media, certificates, and authentication tokens across HTTP and email protocols without byte degradation.",
        },
        {
          title: "SHA-256 Cryptographic Hash",
          description:
            "Secure Hash Algorithm 256 produces a fixed 64-character hexadecimal digest representing the cryptographic fingerprint of any input string. It is widely used to verify file integrity, generate checksums, and validate deterministic data models.",
        },
      ]}
      idealWorkflowsTitle="Best Practices for Engineers & DevOps"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "Do Not Use Base64 for Data Confidentiality",
          description:
            "Base64 is an encoding format, not an encryption cipher. Any encoded string can be converted back to plaintext instantly without a secret key.",
        },
        {
          title: "Use Crypto-Strong UUIDs for Distributed Records",
          description:
            "UUID v4 eliminates the need for database auto-increment coordination across multi-region clusters, avoiding ID guessing vulnerabilities in REST APIs.",
        },
        {
          title: "Verify Payload Integrity with SHA-256",
          description:
            "Compare computed SHA-256 checksums against vendor-published hashes to verify that libraries and binaries were not corrupted during download.",
        },
      ]}
      faqs={[
        {
          question:
            "Is my data sent to an external server when computing SHA-256 hashes?",
          answer:
            "No. SHA-256 hashes are computed entirely inside your browser using the native Web Crypto API (crypto.subtle.digest). No strings, keys, or hashes leave your device.",
        },
        {
          question: "What standard does the UUID generator follow?",
          answer:
            "The generator produces standard RFC 4122 Version 4 Universally Unique Identifiers using cryptographically secure pseudorandom numbers (CSPRNG) via window.crypto.getRandomValues.",
        },
        {
          question:
            "Can Base64 encoding be used for file attachments or binary data?",
          answer:
            "Yes. Base64 represents arbitrary binary data using 64 ASCII characters, making it ideal for embedding data in JSON payloads, data URLs, and email headers without encoding corruption.",
        },
        {
          question: "What is the collision probability of a UUID v4?",
          answer:
            "UUID v4 provides 122 bits of random entropy. To have a 50% chance of generating a single duplicate, you would need to generate approximately 2.71 quintillion UUIDs.",
        },
      ]}
      relatedToolIds={["json-formatter", "diff-checker", "json-to-ts"]}
    />
  );
}
