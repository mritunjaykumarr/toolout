"use client";

import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-black/85 backdrop-blur-md border-b border-white/[0.08] py-4 px-6 transition-colors">
      <div className="max-w-6xl mx-auto flex items-center justify-center relative">
        {/* Only Centered Logo of ToolOut */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2.5 group text-decoration-none focus:outline-none"
          aria-label="ToolOut Home"
        >
          <div className="w-7 h-7 rounded-md bg-white text-black flex items-center justify-center font-bold text-xs tracking-tight transition-transform group-hover:scale-105">
            T
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-semibold text-lg tracking-tight text-white group-hover:text-zinc-200 transition-colors">
              TOOLOUT
            </span>
            <span className="text-xs text-zinc-500 font-medium">
              .online
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
