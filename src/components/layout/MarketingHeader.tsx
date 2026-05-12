"use client";

import Link from "next/link";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MarketingHeader() {
  return (
    <div className="sticky top-6 z-50 flex justify-center w-full px-4">
      <header className="flex h-14 w-full max-w-4xl items-center justify-between px-6 rounded-2xl border border-white/[0.08] bg-black/40 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.8)] ring-1 ring-white/10 ring-inset">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20 group-hover:shadow-violet-500/40 transition-all">
            <Wallet className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="text-base font-bold tracking-tight text-white group-hover:text-violet-400 transition-colors">
            SmartSpend
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="text-xs font-semibold text-zinc-400 hover:text-white hover:bg-transparent" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button
            className="h-9 px-4 rounded-xl bg-violet-600 text-xs font-bold text-white shadow-lg shadow-violet-500/20 hover:bg-violet-500 hover:shadow-violet-500/40 transition-all border-0"
            asChild
          >
            <Link href="/login">Get Started</Link>
          </Button>
        </div>
      </header>
    </div>
  );
}
