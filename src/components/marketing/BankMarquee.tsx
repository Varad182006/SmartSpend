"use client";

import Image from "next/image";
import { INDIAN_BANKS, getBankLogoUrl } from "@/lib/constants";

export function BankMarquee() {
  return (
    <section className="overflow-hidden border-b border-white/[0.04] py-14 bg-[#07070A]">
      <div className="w-full">
        <p className="mb-10 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600">
          Integrated with 20+ major financial institutions
        </p>
        <div className="relative w-full">
          {/* Enhanced Full-Screen Fade Edges */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-40 z-10 bg-gradient-to-r from-[#07070A] via-[#07070A]/80 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-40 z-10 bg-gradient-to-l from-[#07070A] via-[#07070A]/80 to-transparent" />
          
          <div className="animate-marquee flex gap-10 py-4">
            {[...INDIAN_BANKS, ...INDIAN_BANKS].map((bank, i) => {
              return (
                <div
                  key={`${bank.slug}-${i}`}
                  className="group relative flex h-32 w-48 flex-shrink-0 flex-col items-center justify-center rounded-2xl border border-white/[0.05] bg-white/[0.02] transition-all duration-300 hover:border-violet-500/30 hover:bg-white/[0.04] hover:shadow-[0_0_50px_-20px_rgba(139,92,246,0.3)]"
                >
                  {/* Logo Container - slides up significantly on hover */}
                  <div className="transition-transform duration-300 group-hover:-translate-y-5">
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-white p-2.5 shadow-2xl shadow-black/60 group-hover:scale-110 transition-transform duration-300">
                      <Image
                        src={getBankLogoUrl(bank.domain)}
                        alt={bank.name}
                        fill
                        className="object-contain p-1"
                        unoptimized
                      />
                    </div>
                  </div>

                  {/* Hover Bank Name Reveal - added more vertical spacing */}
                  <div className="absolute bottom-5 left-0 right-0 text-center opacity-0 translate-y-3 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                    <span className="text-[11px] font-bold text-violet-400 uppercase tracking-widest px-2 block truncate">
                      {bank.name}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
