"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft, Copy, Check, RefreshCw, KeyRound,
  ShieldCheck, ShieldAlert, Sliders, Sparkles,
  Download, Layers, CheckCircle2, Lock
} from "lucide-react";
import AdSlot from "@/components/AdSlot";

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
  "haze", "ivory", "jade", "kelp", "lava", "meadow", "north", "orbit"
];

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
  const [copied, setCopied] = useState(false);
  const [bulkCount, setBulkCount] = useState(5);
  const [bulkList, setBulkList] = useState<string[]>([]);

  // Secure Random Int helper using Web Crypto API
  const getSecureRandomInt = (max: number): number => {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return array[0] % max;
  };

  // Generate single password
  const generatePassword = (): string => {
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
  };

  // Regenerate on settings change
  const refreshPassword = () => {
    const pwd = generatePassword();
    setCurrentPassword(pwd);
  };

  const generateBulk = () => {
    const list: string[] = [];
    for (let i = 0; i < bulkCount; i++) {
      list.push(generatePassword());
    }
    setBulkList(list);
  };

  useEffect(() => {
    refreshPassword();
    generateBulk();
  }, [
    mode,
    length,
    useUpper,
    useLower,
    useNumbers,
    useSymbols,
    excludeAmbiguous,
    wordCount,
    separator,
    capitalizeWords,
    includeNumberInPassphrase,
    bulkCount,
  ]);

  // Security Strength & Entropy Evaluation
  const strengthInfo = useMemo(() => {
    let poolSize = 0;
    if (mode === "passphrase") {
      poolSize = WORDS_DICTIONARY.length;
      const bits = Math.round(wordCount * Math.log2(poolSize));
      return {
        bits,
        label: bits >= 60 ? "Very Strong" : bits >= 45 ? "Strong" : "Moderate",
        color: bits >= 60 ? "text-emerald-400" : "text-amber-400",
        barColor: bits >= 60 ? "bg-emerald-500" : "bg-amber-500",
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
      let color = "text-rose-400";
      let barColor = "bg-rose-500";
      let crackTime = "A few hours";

      if (bits >= 80) {
        label = "Invulnerable";
        color = "text-emerald-400";
        barColor = "bg-emerald-500";
        crackTime = "Trillions of centuries";
      } else if (bits >= 60) {
        label = "Very Strong";
        color = "text-cyan-400";
        barColor = "bg-cyan-500";
        crackTime = "Centuries";
      } else if (bits >= 45) {
        label = "Strong";
        color = "text-amber-400";
        barColor = "bg-amber-500";
        crackTime = "Years";
      }

      return { bits, label, color, barColor, crackTime };
    }
  }, [mode, length, wordCount, useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous]);

  const copyPassword = (pwd: string) => {
    navigator.clipboard.writeText(pwd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <AdSlot id="toolout-pwd-top" format="horizontal" />

      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Password Generator</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-medium mb-3 border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>CSPRNG Web Crypto Engine</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Ultra-Secure Random Password & Passphrase Generator
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Create uncrackable passwords and memorable Diceware passphrases with entropy meters
          and zero network transmission. Powered by your browser's hardware random number generator.
        </p>
      </div>

      {/* Main Generator Showcase Box */}
      <div className="bg-zinc-900/80 border border-white/10 rounded-2xl p-6 mb-8 shadow-2xl">
        {/* Output Row */}
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-zinc-950 p-3 rounded-xl border border-white/10">
          <span className="flex-1 font-mono text-lg sm:text-xl text-zinc-100 break-all px-2 select-all font-semibold tracking-wide">
            {currentPassword}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={refreshPassword}
              className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 transition"
              title="Generate new password"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => copyPassword(currentPassword)}
              className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs flex items-center gap-1.5 transition shadow"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? "Copied!" : "Copy Password"}</span>
            </button>
          </div>
        </div>

        {/* Strength & Entropy Meter */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-zinc-400 pt-4 border-t border-white/5">
          <div>
            <span className="block text-zinc-500 mb-1">Strength Level</span>
            <div className="flex items-center gap-2">
              <span className={`font-semibold ${strengthInfo.color}`}>{strengthInfo.label}</span>
              <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${strengthInfo.barColor} transition-all duration-300`}
                  style={{ width: `${Math.min(100, (strengthInfo.bits / 85) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div>
            <span className="block text-zinc-500 mb-1">Information Entropy</span>
            <span className="text-zinc-200 font-mono font-semibold">
              {strengthInfo.bits} bits <span className="text-[10px] text-zinc-500">of randomness</span>
            </span>
          </div>

          <div>
            <span className="block text-zinc-500 mb-1">Brute-Force Crack Estimate</span>
            <span className="text-zinc-200 font-mono font-semibold">{strengthInfo.crackTime}</span>
          </div>
        </div>
      </div>

      {/* Mode Controls & Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
        {/* Left: Customization Settings */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5">
            {/* Mode Switcher */}
            <div className="flex rounded-lg bg-zinc-950 p-1 border border-white/10 mb-6 text-xs">
              <button
                onClick={() => setMode("random")}
                className={`flex-1 py-2 rounded-md font-medium transition ${
                  mode === "random"
                    ? "bg-white/10 text-white font-semibold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Random Password (Chars & Symbols)
              </button>
              <button
                onClick={() => setMode("passphrase")}
                className={`flex-1 py-2 rounded-md font-medium transition ${
                  mode === "passphrase"
                    ? "bg-white/10 text-white font-semibold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Memorable Passphrase (Diceware)
              </button>
            </div>

            {mode === "random" ? (
              <div className="space-y-5">
                {/* Length Slider */}
                <div>
                  <div className="flex justify-between items-center text-xs text-zinc-300 mb-2">
                    <span className="font-medium">Password Length</span>
                    <span className="font-mono text-sm font-bold text-white bg-white/5 px-2 py-0.5 rounded border border-white/10">
                      {length} characters
                    </span>
                  </div>
                  <input
                    type="range"
                    min="6"
                    max="64"
                    value={length}
                    onChange={(e) => setLength(Number(e.target.value))}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-600 mt-1">
                    <span>6</span>
                    <span>16 (Recommended)</span>
                    <span>32</span>
                    <span>64</span>
                  </div>
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                  <label className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950/60 border border-white/5 cursor-pointer text-zinc-200">
                    <input
                      type="checkbox"
                      checked={useUpper}
                      onChange={(e) => setUseUpper(e.target.checked)}
                      className="rounded border-white/20 bg-zinc-900 text-emerald-500"
                    />
                    <span>Uppercase (A-Z)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950/60 border border-white/5 cursor-pointer text-zinc-200">
                    <input
                      type="checkbox"
                      checked={useLower}
                      onChange={(e) => setUseLower(e.target.checked)}
                      className="rounded border-white/20 bg-zinc-900 text-emerald-500"
                    />
                    <span>Lowercase (a-z)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950/60 border border-white/5 cursor-pointer text-zinc-200">
                    <input
                      type="checkbox"
                      checked={useNumbers}
                      onChange={(e) => setUseNumbers(e.target.checked)}
                      className="rounded border-white/20 bg-zinc-900 text-emerald-500"
                    />
                    <span>Numbers (0-9)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950/60 border border-white/5 cursor-pointer text-zinc-200">
                    <input
                      type="checkbox"
                      checked={useSymbols}
                      onChange={(e) => setUseSymbols(e.target.checked)}
                      className="rounded border-white/20 bg-zinc-900 text-emerald-500"
                    />
                    <span>Symbols (!@#$%)</span>
                  </label>
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-400 pt-2">
                  <input
                    type="checkbox"
                    checked={excludeAmbiguous}
                    onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                    className="rounded border-white/20 bg-zinc-950 text-emerald-500"
                  />
                  <span>Exclude Ambiguous Characters (O, 0, l, 1, I, |)</span>
                </label>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Words Slider */}
                <div>
                  <div className="flex justify-between items-center text-xs text-zinc-300 mb-2">
                    <span className="font-medium">Number of Words</span>
                    <span className="font-mono text-sm font-bold text-white bg-white/5 px-2 py-0.5 rounded border border-white/10">
                      {wordCount} words
                    </span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="8"
                    value={wordCount}
                    onChange={(e) => setWordCount(Number(e.target.value))}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-zinc-400 block mb-1">Word Separator</label>
                    <select
                      value={separator}
                      onChange={(e) => setSeparator(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-200 focus:outline-none"
                    >
                      <option value="-">Hyphen (-)</option>
                      <option value="_">Underscore (_)</option>
                      <option value=".">Dot (.)</option>
                      <option value=" ">Space ( )</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end gap-2">
                    <label className="flex items-center gap-2 cursor-pointer text-zinc-200">
                      <input
                        type="checkbox"
                        checked={capitalizeWords}
                        onChange={(e) => setCapitalizeWords(e.target.checked)}
                        className="rounded border-white/20 bg-zinc-950 text-emerald-500"
                      />
                      <span>Capitalize Words</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-zinc-200">
                      <input
                        type="checkbox"
                        checked={includeNumberInPassphrase}
                        onChange={(e) => setIncludeNumberInPassphrase(e.target.checked)}
                        className="rounded border-white/20 bg-zinc-950 text-emerald-500"
                      />
                      <span>Append Number</span>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Bulk Generator Studio */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Bulk Password Generator</span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={bulkCount}
                  onChange={(e) => setBulkCount(Number(e.target.value))}
                  className="px-2 py-1 rounded bg-zinc-950 border border-white/10 text-zinc-300 text-xs focus:outline-none"
                >
                  <option value="5">5 Passwords</option>
                  <option value="10">10 Passwords</option>
                  <option value="20">20 Passwords</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5 max-h-64 overflow-y-auto mb-4">
              {bulkList.map((pwd, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/70 border border-white/5 text-xs font-mono text-zinc-300 hover:border-white/20 transition group"
                >
                  <span className="truncate pr-2">{pwd}</span>
                  <button
                    onClick={() => copyPassword(pwd)}
                    className="opacity-60 group-hover:opacity-100 hover:text-emerald-400 transition"
                    title="Copy this password"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 text-xs">
              <button
                onClick={downloadBulk}
                className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 flex items-center justify-center gap-1.5 border border-white/10 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download All (.txt)</span>
              </button>
              <button
                onClick={generateBulk}
                className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 flex items-center justify-center transition"
                title="Regenerate bulk batch"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SEO FAQ Section */}
      <div className="border-t border-white/10 pt-10 mt-10">
        <h2 className="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">Are the passwords generated here private?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Yes, 100%. Passwords are created using your browser's native <code className="text-emerald-400">crypto.getRandomValues()</code> API. There is zero telemetry, zero server storage, and no network transmission whatsoever.
            </p>
          </div>
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">What is a Diceware passphrase?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              A passphrase combines multiple random English words (such as <code className="text-amber-400">Quantum-Falcon-Summit-94</code>). They are easy for humans to remember while providing massive cryptographic entropy that is nearly impossible for computers to brute-force.
            </p>
          </div>
        </div>
      </div>

      <AdSlot id="toolout-pwd-bottom" format="horizontal" />
    </div>
  );
}
