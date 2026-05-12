"use client";

import { getBankColors, INDIAN_BANKS, getBankLogoUrl } from "@/lib/constants";
import { motion } from "framer-motion";
import { Wifi } from "lucide-react";
import Image from "next/image";

interface CardVisualProps {
  bankName: string;
  cardVariant: string;
  last4?: string | null;
  pointsBalance?: number;
  className?: string;
  compact?: boolean;
}

export function CardVisual({
  bankName,
  cardVariant,
  last4,
  pointsBalance,
  className = "",
  compact = false,
}: CardVisualProps) {
  const bank = INDIAN_BANKS.find(
    (b) => b.name.toLowerCase() === bankName.toLowerCase()
  );
  const slug = bank?.slug || "hdfc";
  const colors = getBankColors(slug);
  const logoUrl = bank ? getBankLogoUrl(bank.domain) : null;

  if (compact) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl p-3 ${className}`}
        style={{
          background: `linear-gradient(135deg, ${colors.from}, ${colors.to})`,
        }}
      >
        <div className="flex items-center gap-2">
          {logoUrl && (
            <Image
              src={logoUrl}
              alt={bankName}
              width={20}
              height={20}
              className="rounded bg-white/20 p-0.5"
              unoptimized
            />
          )}
          <div>
            <p className="text-xs font-semibold text-white/90">{cardVariant}</p>
            <p className="text-[10px] text-white/60">{bankName}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02, rotateY: 5 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative aspect-[1.586/1] w-full max-w-[380px] overflow-hidden rounded-2xl p-6 shadow-2xl ${className}`}
      style={{
        background: `linear-gradient(135deg, ${colors.from}, ${colors.to})`,
      }}
    >
      {/* Decorative Elements */}
      <div
        className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-10"
        style={{ background: colors.accent }}
      />
      <div
        className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full opacity-5"
        style={{ background: colors.accent }}
      />

      {/* Card Content */}
      <div className="relative z-10 flex h-full flex-col justify-between">
        {/* Top Row */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {logoUrl && (
              <Image
                src={logoUrl}
                alt={bankName}
                width={32}
                height={32}
                className="rounded-lg bg-white/20 p-1"
                unoptimized
              />
            )}
            <div>
              <p className="text-sm font-bold text-white">{bankName}</p>
              <p className="text-xs text-white/60">{cardVariant}</p>
            </div>
          </div>
          <Wifi className="h-6 w-6 rotate-90 text-white/40" />
        </div>

        {/* Card Number */}
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-0.5">
                {[1, 2, 3, 4].map((j) => (
                  <div
                    key={j}
                    className="h-1.5 w-1.5 rounded-full bg-white/30"
                  />
                ))}
              </div>
            ))}
          </div>
          <span className="text-lg font-mono tracking-wider text-white/90">
            {last4 || "••••"}
          </span>
        </div>

        {/* Bottom Row */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-white/40">
              Points Balance
            </p>
            <p className="text-lg font-bold text-white">
              {(pointsBalance || 0).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="flex h-8 w-12 items-center justify-center">
            <div className="flex -space-x-2">
              <div className="h-6 w-6 rounded-full bg-red-500/80" />
              <div className="h-6 w-6 rounded-full bg-yellow-500/60" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
