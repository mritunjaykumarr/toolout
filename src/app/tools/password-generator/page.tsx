"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  Download,
  Layers,
  KeyRound,
  Lock,
} from "lucide-react";
import { ToolShell, ModeTabs, Badge } from "@/components/tool-shell";

const WORDS_DICTIONARY = [
  "falcon", "orbit", "crystal", "quantum", "galaxy", "nebula", "cipher",
  "zenith", "aurora", "beacon", "canyon", "echo", "ember", "frost", "glacier",
  "horizon", "island", "jungle", "karma", "lagoon", "matrix", "nexus", "oasis",
  "phoenix", "pulsar", "quasar", "radar", "shadow", "summit", "timber", "ultra",
  "vortex", "whisper", "zenon", "blaze", "comet", "dynamo", "drift", "flame",
  "granite", "haven", "indigo", "javelin", "kinetic", "lunar", "magnet", "nova",
  "ocean", "prism", "quartz", "ripple", "solar", "tidal", "urban", "vector",
  "wave", "apex", "breeze", "cedar", "delta", "element", "fjord", "grove",
  "hyper", "iron", "jasper", "krypton", "laser", "mystic", "nomad", "ozone",
  "pilot", "quarry", "rocket", "sierra", "titan", "unity", "vivid", "warp",
  "yonder", "atlas", "bluff", "cloud", "dusk", "eagle", "flash", "garnet",
  "harbor", "ionic", "jupiter", "kayak", "leaf", "meteor", "native", "optic",
  "pebble", "quick", "rover", "sapphire", "thunder", "uranus", "velocity",
  "wild", "alder", "birch", "crest", "dune", "elm", "forest", "geyser",
  "haze", "ivory", "jade", "kelp", "lava", "meadow", "north", "orbit",
];

function getSecureRandomInt(max: number): number {
  if (typeof window === "undefined" || !window.crypto || max <= 0) return 0;
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  return array[0] % max;
}

export default function PasswordGeneratorPage() {
  const [mode, setMode] = useState<"random" | "passphrase">("random");

  // Random mode options
  const [length, setLength] = useState(18);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);

  // Passphrase mode options
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState("-");
  const [capitalizeWords, setCapitalizeWords] = useState(true);
  const [includeNumberInPassphrase, setIncludeNumberInPassphrase] = useState(true);

  // Output states
  const [currentPassword, setCurrentPassword] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [bulkCount, setBulkCount] = useState(5);
  const [bulkList, setBulkList] = useState<string[]>([]);

  const generatePassword = useCallback((): string => {
    if (mode === "passphrase") {
      const selectedWords: string[] = [];
      for (let i = 0; i < wordCount; i++) {
        let w = WORDS_DICTIONARY[getSecureRandomInt(WORDS_DICTIONARY.length)];
        if (capitalizeWords) {
          w = w.charAt(0).toUpperCase() + w.slice(1);
        }
        selectedWords.push(w);
      }
      if (includeNumberInPassphrase) {
        const randNum = getSecureRandomInt(99) + 1;
        selectedWords.push(String(randNum));
      }
      return selectedWords.join(separator);
    } else {
      let chars = "";
      if (useUpper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      if (useLower) chars += "abcdefghijklmnopqrstuvwxyz";
      if (useNumbers) chars += "0123456789";
      if (useSymbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";

      if (excludeAmbiguous) {
        chars = chars.replace(/[O0l1I|]/g, "");
      }

      if (!chars) {
        chars = "abcdefghijklmnopqrstuvwxyz";
      }

      let result = "";
      for (let i = 0; i < length; i++) {
        result += chars[getSecureRandomInt(chars.length)];
      }
      return result;
    }
  }, [
    mode,
    wordCount,
    capitalizeWords,
    includeNumberInPassphrase,
    separator,
    useUpper,
    useLower,
    useNumbers,
    useSymbols,
    excludeAmbiguous,
    length,
  ]);

  const refreshPassword = useCallback(() => {
    setCurrentPassword(generatePassword());
  }, [generatePassword]);

  const generateBulk = useCallback(() => {
    const list: string[] = [];
    for (let i = 0; i < bulkCount; i++) {
      list.push(generatePassword());
    }
    setBulkList(list);
  }, [bulkCount, generatePassword]);

  useEffect(() => {
    refreshPassword();
    generateBulk();
  }, [refreshPassword, generateBulk]);

  const strengthInfo = useMemo(() => {
    let poolSize = 0;
    if (mode === "passphrase") {
      poolSize = WORDS_DICTIONARY.length;
      const bits = Math.round(wordCount * Math.log2(poolSize));
      const isStrong = bits >= 60;
      return {
        bits,
        label: bits >= 60 ? "Very Strong" : bits >= 45 ? "Strong" : "Moderate",
        badgeVariant: (isStrong ? "success" : "warning") as "success" | "warning" | "info" | "danger",
        textColor: isStrong ? "text-[var(--success)]" : "text-[var(--warning)]",
        barColor: isStrong ? "var(--success)" : "var(--warning)",
        crackTime: bits >= 60 ? "Millions of years" : "Several centuries",
      };
    } else {
      if (useUpper) poolSize += 26;
      if (useLower) poolSize += 26;
      if (useNumbers) poolSize += 10;
      if (useSymbols) poolSize += 26;
      if (excludeAmbiguous) poolSize -= 6;
      if (poolSize <= 0) poolSize = 26;

      const bits = Math.round(length * Math.log2(poolSize));
      let label = "Weak";
      let badgeVariant: "success" | "warning" | "info" | "danger" = "danger";
      let textColor = "text-[var(--danger)]";
      let barColor = "var(--danger)";
      let crackTime = "A few hours";

      if (bits >= 80) {
        label = "Invulnerable";
        badgeVariant = "success";
        textColor = "text-[var(--success)]";
        barColor = "var(--success)";
        crackTime = "Trillions of centuries";
      } else if (bits >= 60) {
        label = "Very Strong";
        badgeVariant = "info";
        textColor = "text-[var(--info)]";
        barColor = "var(--info)";
        crackTime = "Centuries";
      } else if (bits >= 45) {
        label = "Strong";
        badgeVariant = "warning";
        textColor = "text-[var(--warning)]";
        barColor = "var(--warning)";
        crackTime = "Years";
      }

      return { bits, label, badgeVariant, textColor, barColor, crackTime };
    }
  }, [mode, length, wordCount, useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous]);

  const copyPassword = (pwd: string, key = "main") => {
    if (!pwd) return;
    navigator.clipboard.writeText(pwd);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
  };

  const downloadBulk = () => {
    const content = bulkList.join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toolout-passwords-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: "Utilities", href: "/tools" },
        { label: "Password Generator" },
      ]}
      eyebrow="SECURITY UTILITY · WEB CRYPTO CSPRNG"
      title="Ultra-Secure Password & Passphrase Generator."
      italicTitleWord="Generator."
      description="Create high-entropy random passwords and memorable Diceware passphrases using your browser's cryptographic random generator with zero logging."
      processingMode="client"
      modeTabs={
        <ModeTabs
          activeTab={mode}
          onChange={(id) => setMode(id as "random" | "passphrase")}
          helperText="Hardware-seeded window.crypto.getRandomValues()"
          tabs={[
            {
              id: "random",
              label: "Random Password (Chars & Symbols)",
              icon: <KeyRound className="w-4 h-4" aria-hidden="true" />,
            },
            {
              id: "passphrase",
              label: "Memorable Passphrase (Diceware)",
              icon: <Lock className="w-4 h-4" aria-hidden="true" />,
            },
          ]}
        />
      }
      workspace={
        <div className="space-y-6">
          {/* Primary Generated Password Showcase */}
          <div className="editorial-framed-workspace">
            <div className="editorial-pane-toolbar">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                <span className="text-sm font-semibold text-[var(--text)]">
                  Generated Credential
                </span>
                <Badge variant={strengthInfo.badgeVariant} size="sm">
                  {strengthInfo.label}
                </Badge>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={refreshPassword}
                  className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Regenerate</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyPassword(currentPassword, "main")}
                  className="editorial-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer"
                >
                  {copiedKey === "main" ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Password</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 bg-[var(--input)]">
              <div
                aria-live="polite"
                className="p-4 rounded-xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] font-mono text-lg sm:text-2xl text-[var(--text)] break-all select-all font-semibold tracking-wide min-h-[64px] flex items-center"
              >
                {currentPassword || "Generating…"}
              </div>
            </div>

            <div className="bg-[var(--surface-2)] border-t-[1.5px] border-[var(--border-soft)] px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="block text-[var(--text-3)] font-semibold uppercase tracking-wider mb-1.5">
                  Strength Level
                </span>
                <div className="flex items-center gap-2.5">
                  <span className={`font-bold text-sm ${strengthInfo.textColor}`}>
                    {strengthInfo.label}
                  </span>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.min(100, Math.round((strengthInfo.bits / 85) * 100))}
                    aria-label="Password strength meter"
                    className="flex-1 h-2.5 bg-[var(--input)] border border-[var(--border)] rounded-full overflow-hidden"
                  >
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, (strengthInfo.bits / 85) * 100)}%`,
                        backgroundColor: strengthInfo.barColor,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-[var(--text-3)] font-semibold uppercase tracking-wider mb-1.5">
                  Information Entropy
                </span>
                <span className="text-sm text-[var(--text)] font-mono font-bold">
                  {strengthInfo.bits} bits{" "}
                  <span className="text-xs font-sans font-normal text-[var(--text-2)]">
                    of randomness
                  </span>
                </span>
              </div>

              <div>
                <span className="block text-[var(--text-3)] font-semibold uppercase tracking-wider mb-1.5">
                  Brute-Force Crack Estimate
                </span>
                <span className="text-sm text-[var(--text)] font-mono font-bold">
                  {strengthInfo.crackTime}
                </span>
              </div>
            </div>
          </div>

          {/* Customization Controls + Bulk Generator */}
          <div className="editorial-framed-workspace">
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y-[1.5px] lg:divide-y-0 lg:divide-x-[1.5px] divide-[var(--border)] min-w-0">
              {/* Left: Settings */}
              <div className="lg:col-span-7 flex flex-col min-w-0">
                <div className="editorial-pane-toolbar">
                  <span className="text-sm font-semibold text-[var(--text)]">
                    {mode === "random" ? "Character Pool Settings" : "Diceware Word Settings"}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-3)] ml-auto">
                    {mode === "random" ? `${length} characters` : `${wordCount} words`}
                  </span>
                </div>

                <div className="p-5 sm:p-6 bg-[var(--surface)] flex-1 space-y-5">
                  {mode === "random" ? (
                    <>
                      <div>
                        <div className="flex justify-between items-center text-sm mb-2">
                          <label htmlFor="pwd-length-slider" className="font-semibold text-[var(--text)]">
                            Password Length
                          </label>
                          <span className="font-mono text-sm font-bold text-[var(--text)] bg-[var(--surface-2)] px-2.5 py-0.5 rounded-lg border border-[var(--border)]">
                            {length} characters
                          </span>
                        </div>
                        <input
                          id="pwd-length-slider"
                          type="range"
                          min="6"
                          max="64"
                          value={length}
                          onChange={(e) => setLength(Number(e.target.value))}
                          className="w-full h-2 bg-[var(--surface-2)] rounded-lg cursor-pointer accent-[var(--accent)]"
                        />
                        <div className="flex justify-between text-xs text-[var(--text-3)] font-mono mt-1.5">
                          <span>6</span>
                          <span>16 (Recommended)</span>
                          <span>32</span>
                          <span>64</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] pt-1">
                        {[
                          { label: "Uppercase (A-Z)", checked: useUpper, set: setUseUpper },
                          { label: "Lowercase (a-z)", checked: useLower, set: setUseLower },
                          { label: "Numbers (0-9)", checked: useNumbers, set: setUseNumbers },
                          { label: "Symbols (!@#$%)", checked: useSymbols, set: setUseSymbols },
                        ].map((opt) => (
                          <label
                            key={opt.label}
                            className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] hover:border-[var(--border)] cursor-pointer text-[var(--text)] font-medium transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={opt.checked}
                              onChange={(e) => opt.set(e.target.checked)}
                              className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)] cursor-pointer"
                            />
                            <span>{opt.label}</span>
                          </label>
                        ))}
                      </div>

                      <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-[13px] text-[var(--text-2)] pt-1">
                        <input
                          type="checkbox"
                          checked={excludeAmbiguous}
                          onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                          className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)] cursor-pointer"
                        />
                        <span>Exclude Ambiguous Characters (O, 0, l, 1, I, |)</span>
                      </label>
                    </>
                  ) : (
                    <>
                      <div>
                        <div className="flex justify-between items-center text-sm mb-2">
                          <label htmlFor="pwd-words-slider" className="font-semibold text-[var(--text)]">
                            Number of Words
                          </label>
                          <span className="font-mono text-sm font-bold text-[var(--text)] bg-[var(--surface-2)] px-2.5 py-0.5 rounded-lg border border-[var(--border)]">
                            {wordCount} words
                          </span>
                        </div>
                        <input
                          id="pwd-words-slider"
                          type="range"
                          min="3"
                          max="8"
                          value={wordCount}
                          onChange={(e) => setWordCount(Number(e.target.value))}
                          className="w-full h-2 bg-[var(--surface-2)] rounded-lg cursor-pointer accent-[var(--accent)]"
                        />
                        <div className="flex justify-between text-xs text-[var(--text-3)] font-mono mt-1.5">
                          <span>3 words</span>
                          <span>5 words</span>
                          <span>8 words</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
                        <div>
                          <label
                            htmlFor="passphrase-separator"
                            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block mb-1.5"
                          >
                            Word Separator
                          </label>
                          <select
                            id="passphrase-separator"
                            value={separator}
                            onChange={(e) => setSeparator(e.target.value)}
                            className="w-full h-11 px-3 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] focus:border-[var(--border)] text-sm font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] cursor-pointer"
                          >
                            <option value="-">Hyphen (-)</option>
                            <option value="_">Underscore (_)</option>
                            <option value=".">Dot (.)</option>
                            <option value=" ">Space ( )</option>
                          </select>
                        </div>

                        <div className="flex flex-col justify-end gap-2.5">
                          <label className="flex items-center gap-2.5 cursor-pointer text-[var(--text)] font-medium">
                            <input
                              type="checkbox"
                              checked={capitalizeWords}
                              onChange={(e) => setCapitalizeWords(e.target.checked)}
                              className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)] cursor-pointer"
                            />
                            <span>Capitalize Words</span>
                          </label>

                          <label className="flex items-center gap-2.5 cursor-pointer text-[var(--text)] font-medium">
                            <input
                              type="checkbox"
                              checked={includeNumberInPassphrase}
                              onChange={(e) => setIncludeNumberInPassphrase(e.target.checked)}
                              className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)] cursor-pointer"
                            />
                            <span>Append Number</span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="editorial-pane-status">
                  <span>Zero telemetry · Never leaves browser</span>
                  <span className="font-mono text-xs text-[var(--text-3)]">
                    Web Crypto CSPRNG
                  </span>
                </div>
              </div>

              {/* Right: Bulk Generator */}
              <div className="lg:col-span-5 flex flex-col min-w-0">
                <div className="editorial-pane-toolbar">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                    <span className="text-sm font-semibold text-[var(--text)]">
                      Bulk Batch Generator
                    </span>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <label htmlFor="bulk-count-select" className="sr-only">
                      Bulk password count
                    </label>
                    <select
                      id="bulk-count-select"
                      value={bulkCount}
                      onChange={(e) => setBulkCount(Number(e.target.value))}
                      className="h-9 px-3 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border)] text-[13px] font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] cursor-pointer"
                    >
                      <option value="5">5 Passwords</option>
                      <option value="10">10 Passwords</option>
                      <option value="20">20 Passwords</option>
                    </select>
                  </div>
                </div>

                <div className="p-4 sm:p-5 bg-[var(--input)] flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {bulkList.map((pwd, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border-soft)] hover:border-[var(--border)] text-xs font-mono text-[var(--text)] transition-colors min-w-0"
                      >
                        <span className="truncate">{pwd}</span>
                        <button
                          type="button"
                          onClick={() => copyPassword(pwd, `bulk-${idx}`)}
                          aria-label={`Copy generated password ${idx + 1}`}
                          className="p-1.5 rounded-lg text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] shrink-0 cursor-pointer transition-colors"
                          title="Copy this password"
                        >
                          {copiedKey === `bulk-${idx}` ? (
                            <Check className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={downloadBulk}
                      className="editorial-btn-secondary flex-1 py-2 px-3.5 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download All (.txt)</span>
                    </button>
                    <button
                      type="button"
                      onClick={generateBulk}
                      aria-label="Regenerate bulk batch"
                      title="Regenerate bulk batch"
                      className="editorial-btn-secondary px-3.5 py-2 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="editorial-pane-status">
                  <span>{bulkList.length} credentials ready</span>
                  <span className="font-mono text-xs text-[var(--text-3)]">
                    Plaintext .txt export
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Hardware-Backed Randomness Without Telemetry"
      whyUseIntro="Strong credentials start with unpredictable entropy. ToolOut computes every password and Diceware passphrase locally in your browser using the W3C Web Crypto API with zero network calls."
      whyUseFeatures={[
        {
          title: "Cryptographic CSPRNG Entropy",
          description:
            "Uses native window.crypto.getRandomValues() rather than predictable Math.random(), giving uniform selection across your chosen pool.",
        },
        {
          title: "Random Strings & Diceware Passphrases",
          description:
            "Switch seamlessly between 6–64 character mixed-symbol strings and 3–8 word Diceware passphrases you can actually type from memory.",
        },
        {
          title: "Bulk Credential Batch Export",
          description:
            "Generate 5, 10, or 20 fresh passwords simultaneously and export them as a local .txt batch for onboarding or secret rotation.",
        },
      ]}
      idealWorkflowsTitle="Ideal Security Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "Admin & Vault Master Passwords",
          description:
            "Create 18+ character passwords mixing uppercase, lowercase, digits, and symbols with over 100 bits of entropy for password managers.",
        },
        {
          title: "Memorable Device & Disk Passphrases",
          description:
            "Use capitalized 4–6 word passphrases with hyphen or dot separators for BitLocker, FileVault, and SSH keys typed by hand.",
        },
        {
          title: "Staging & Team Provisioning",
          description:
            "Generate isolated bulk credentials offline in your browser when setting up test environments or temporary user accounts.",
        },
      ]}
      faqs={[
        {
          question: "Are the passwords generated here private?",
          answer:
            "Yes, 100%. Passwords are created using your browser's native crypto.getRandomValues() API. There is zero telemetry, zero server storage, and no network transmission whatsoever.",
        },
        {
          question: "What is a Diceware passphrase?",
          answer:
            "A passphrase combines multiple random English words (such as Quantum-Falcon-Summit-94). They are easy for humans to remember while providing strong cryptographic entropy that resists brute-force guessing.",
        },
        {
          question: "When should I exclude ambiguous characters?",
          answer:
            "Enable Exclude Ambiguous Characters (O, 0, l, 1, I, |) whenever someone will read or transcribe a password visually from a screen or printout.",
        },
      ]}
      relatedToolIds={["dev-utils", "link-shortener", "json-formatter"]}
    />
  );
}
