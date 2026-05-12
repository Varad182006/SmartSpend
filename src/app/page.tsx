"use client";

import { useEffect, useState } from "react";
import type { PublicStats } from "@/types";

// Layout & Navigation
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { Footer } from "@/components/layout/Footer";

// Page Sections (extracted to modular components)
import { Hero } from "@/components/marketing/Hero";
import { StatsSection } from "@/components/marketing/StatsSection";
import { BankMarquee } from "@/components/marketing/BankMarquee";
import { FeaturesSection } from "@/components/marketing/FeaturesSection";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";

export default function LandingPage() {
  const [stats, setStats] = useState<PublicStats>({
    totalUsers: 12450,
    totalSavings: 4250000,
    totalRecommendations: 23700,
  });

  useEffect(() => {
    fetch("/api/public/stats")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) setStats(d.data);
      })
      .catch((err) => {
        console.warn("Public stats fetch failed – using fallback figures", err);
      });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#07070A] text-zinc-100">
      {/* Visual Navigation Bar */}
      <MarketingHeader />
      
      <main className="flex-1">
        {/* Modular Marketing Sections built for readability and scale */}
        <Hero />
        <StatsSection stats={stats} />
        <BankMarquee />
        <FeaturesSection />
        <TestimonialsSection />
      </main>

      {/* Comprehensive Footer containing Contact info & FAQs */}
      <Footer />
    </div>
  );
}
