"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Type } from "lucide-react";

export default function HeroPlayground() {
  const [text, setText] = useState("Small tools. Big possibilities.");
  const [mode, setMode] = useState("Title case");
  const [notice, setNotice] = useState("");
  const result = mode === "UPPERCASE" ? text.toUpperCase() : mode === "lowercase" ? text.toLowerCase() : text.toLowerCase().replace(/\b\p{L}/gu, letter => letter.toUpperCase());
  const copy = async () => {
    try { await navigator.clipboard.writeText(result); setNotice("Copied to clipboard"); }
    catch { setNotice("Copy unavailable. Select the result and copy it manually."); }
  };
  return <div className="hero-playground" data-hero-art>
    <div className="playground-top"><div className="window-dots" aria-hidden="true"><i /><i /><i /></div><span>YOUR EVERYDAY TOOLKIT</span><span className="live-label"><i /> Live</span></div>
    <div className="playground-body">
      <div className="playground-title"><span className="playground-icon"><Type size={23} /></span><div><h2>A little less typing.</h2><p>Try the case converter, right here.</p></div></div>
      <label htmlFor="demo-text">YOUR TEXT</label><textarea id="demo-text" rows={2} maxLength={500} value={text} onChange={event => { setText(event.target.value); setNotice(""); }} />
      <div className="demo-modes" aria-label="Text case">{["Title case", "UPPERCASE", "lowercase"].map(item => <button key={item} onClick={() => { setMode(item); setNotice(""); }} type="button" aria-pressed={mode === item} className={mode === item ? "is-active" : ""}>{item}</button>)}</div>
      <div className="demo-result"><span>THE LITTLE TRANSFORMATION</span><p>{result || "Your transformed text appears here."}</p><button type="button" onClick={copy} disabled={!result} aria-label="Copy converted text">{notice === "Copied to clipboard" ? <Check size={17} /> : <Copy size={17} />}</button></div>
      <div className="demo-foot"><span>{text.trim() ? text.trim().split(/\s+/u).length : 0} words · {text.length} characters</span><Link href="/tools/case-converter">Full workspace <ArrowUpRight size={14} /></Link></div><p className="demo-notice" role="status">{notice || "Everything in this demo stays in your browser."}</p>
    </div>
    <div className="hero-sticker"><span><Check size={15} /></span>One less thing on your to-do list.</div>
  </div>;
}
