"use client";

import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import type { PublicStats } from "@/types";

interface StatsSectionProps {
  stats: PublicStats;
}

export function StatsSection({ stats }: StatsSectionProps) {
  return (
    <section className="border-y border-white/[0.04] bg-white/[0.01]">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="text-center">
            <div className="text-3xl font-bold text-white sm:text-4xl">
              <AnimatedCounter value={stats.totalUsers} suffix="+" />
            </div>
            <p className="mt-1.5 text-sm text-zinc-500">Active Users</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white sm:text-4xl">
              <AnimatedCounter value={stats.totalSavings} prefix="₹" />
            </div>
            <p className="mt-1.5 text-sm text-zinc-500">Total Savings</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white sm:text-4xl">
              <AnimatedCounter value={stats.totalRecommendations} suffix="+" />
            </div>
            <p className="mt-1.5 text-sm text-zinc-500">Recommendations Made</p>
          </div>
        </div>
      </div>
    </section>
  );
}
