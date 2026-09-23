"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Check, Share2, Sparkles } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import { TOOLS } from "@/lib/tools";
import { useToolbox } from "./ToolPreferences";

export default function ToolWorkspaceNav() {
  const pathname = usePathname();
  const tool = TOOLS.find(item => item.path === pathname);
  const { saved, toggleSaved, recordVisit, storageNotice } = useToolbox();
  const [notice, setNotice] = useState("");
  const reduced = useReducedMotion();
  useEffect(() => { if (tool) recordVisit(tool.id); }, [tool, recordVisit]);
  const share = async () => {
    try { await navigator.clipboard.writeText(`${window.location.origin}${pathname}`); setNotice("Tool link copied"); }
    catch { setNotice("Copy the page address from your browser to share this tool."); }
  };
  return <m.aside key={pathname} className="workspace-nav-wrap" aria-label="Tool actions" initial={false} animate={reduced ? undefined : { opacity: [.6, 1] }} transition={{ duration: .25 }}><div className="safe-container workspace-nav"><span className="workspace-helper"><Sparkles size={14} /> A focused workspace for one quick task</span><div className="workspace-actions">{tool && <button type="button" aria-pressed={saved.includes(tool.id)} onClick={() => toggleSaved(tool.id)}><Bookmark size={15} fill={saved.includes(tool.id) ? "currentColor" : "none"} />{saved.includes(tool.id) ? "Saved" : "Save tool"}</button>}<button type="button" onClick={share}>{notice === "Tool link copied" ? <Check size={15} /> : <Share2 size={15} />}Share</button><Link href="/contact" aria-label="Report an issue with a tool">Feedback <ArrowUpRight size={14} /></Link></div></div><p className="workspace-notice" role="status">{notice || storageNotice}</p></m.aside>;
}
