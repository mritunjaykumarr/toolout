"use client";

// Non-WebGL hero visual — a glowing "toolkit orbit": a pulsing brand core ringed
// by three rotating orbital tracks that carry floating tool glyphs, wrapped in a
// slow conic halo and dusted with drifting light. Pure CSS transforms (composited,
// no WebGL / no battery drain), fully theme-aware through the page's CSS variables,
// and frozen automatically under prefers-reduced-motion by the global CSS rule.

import type { CSSProperties } from "react";
import { Scissors, Wand2, Image as ImageIcon, FileText, QrCode, Sparkles } from "lucide-react";

// Deterministic light-dust field — no Math.random, so SSR and client agree.
const DUST: Array<{ x: number; y: number; dur: number; delay: number }> = [
  { x: 62, y: 90, dur: 6.5, delay: 0 },
  { x: 118, y: 372, dur: 7.5, delay: 1.2 },
  { x: 470, y: 132, dur: 6, delay: 0.6 },
  { x: 508, y: 358, dur: 8, delay: 2.1 },
  { x: 250, y: 40, dur: 5.5, delay: 1.7 },
  { x: 40, y: 250, dur: 7, delay: 0.3 },
  { x: 420, y: 470, dur: 6.8, delay: 2.6 },
  { x: 300, y: 512, dur: 7.2, delay: 1 },
  { x: 175, y: 150, dur: 5.8, delay: 3 },
];

const dustStyle = (d: (typeof DUST)[number]): CSSProperties =>
  ({ left: d.x, top: d.y, "--d": `${d.dur}s`, "--delay": `${d.delay}s` } as CSSProperties);

export default function HeroVisual() {
  return (
    <div className="hero-canvas hero-visual" aria-hidden="true">
      <div className="hv-stage">
        <div className="hv-aura" />
        <div className="hv-halo" />

        {/* Orbital tracks — each ring rotates; the chip counter-rotates to stay upright. */}
        <div className="hv-orbit hv-orbit-1">
          <span className="hv-chip hv-chip-top"><Wand2 /></span>
        </div>
        <div className="hv-orbit hv-orbit-2">
          <span className="hv-chip hv-chip-top"><Scissors /></span>
          <span className="hv-chip hv-chip-bottom"><ImageIcon /></span>
        </div>
        <div className="hv-orbit hv-orbit-3">
          <span className="hv-chip hv-chip-left"><FileText /></span>
          <span className="hv-chip hv-chip-right"><QrCode /></span>
        </div>

        {/* Glowing core */}
        <div className="hv-core"><Sparkles /></div>

        {DUST.map((d, i) => (
          <span key={i} className="hv-dust" style={dustStyle(d)} />
        ))}
      </div>
    </div>
  );
}
