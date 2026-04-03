import Link from "next/link";
import { Wallet } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#0A0A0F]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
              <Wallet className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-semibold text-white">
              Smart<span className="text-violet-400">Spend</span>
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/login" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
              Login
            </Link>
            <span className="text-xs text-zinc-600">
              © {new Date().getFullYear()} SmartSpend. All rights reserved.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
