"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  CreditCard,
  Sparkles,
  TrendingUp,
  Shield,
  Zap,
  ArrowRight,
  Star,
  ChevronRight,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/animated-counter";
import { Footer } from "@/components/footer";
import { useEffect, useState } from "react";
import type { PublicStats } from "@/types";
import { INDIAN_BANKS, getBankLogoUrl } from "@/lib/constants";

const features = [
  {
    icon: Sparkles,
    title: "AI-Powered Recommendations",
    description:
      "Claude AI analyzes your cards in real-time to find the best one for every purchase.",
    gradient: "from-violet-500 to-purple-500",
  },
  {
    icon: TrendingUp,
    title: "Maximize Rewards",
    description:
      "Track points, cashback, milestones and never miss a reward opportunity again.",
    gradient: "from-cyan-500 to-blue-500",
  },
  {
    icon: Shield,
    title: "Smart Card Vault",
    description:
      "Securely manage all your credit cards with real-time benefit tracking.",
    gradient: "from-emerald-500 to-green-500",
  },
  {
    icon: Zap,
    title: "Instant Insights",
    description:
      "Get AI-generated opportunities for milestone bonuses and expiring rewards.",
    gradient: "from-amber-500 to-orange-500",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Software Engineer",
    content:
      "SmartSpend helped me earn ₹24,000 more in cashback last year. The AI recommendations are incredibly accurate!",
    avatar: "PS",
  },
  {
    name: "Rahul Mehta",
    role: "Business Owner",
    content:
      "I have 6 credit cards and always used the wrong one. SmartSpend saved me over ₹50,000 in missed rewards.",
    avatar: "RM",
  },
  {
    name: "Anita Patel",
    role: "Marketing Manager",
    content:
      "The milestone alerts alone are worth it. I never miss a spend target bonus anymore.",
    avatar: "AP",
  },
];

export default function LandingPage() {
  const [stats, setStats] = useState<PublicStats>({
    totalUsers: 12450,
    totalSavings: 4250000,
    totalRecommendations: 89200,
  });

  useEffect(() => {
    fetch("/api/public/stats")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) setStats(d.data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#07070A]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.04] bg-[#07070A]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
              <Wallet className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Smart<span className="text-violet-400">Spend</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="text-zinc-400 hover:text-white" >
              <Link href="/login">Sign in</Link>
            </Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all border-0"
              
            >
              <Link href="/login">
                Get Started <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0">
          <div className="absolute left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-violet-600/10 blur-[120px]" />
          <div className="absolute right-1/4 top-1/3 h-[400px] w-[400px] rounded-full bg-purple-600/8 blur-[100px]" />
          <div className="absolute bottom-0 left-1/2 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-cyan-600/5 blur-[80px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 sm:pt-32 lg:px-8 lg:pt-40">
          <div className="mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300">
                <Sparkles className="h-3.5 w-3.5" />
                Powered by Claude AI
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
                Never use the{" "}
                <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                  wrong card
                </span>{" "}
                again
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-zinc-400 sm:text-xl">
                SmartSpend analyzes all your credit cards in real-time and tells you
                exactly which one to use for maximum rewards on every purchase.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
            >
              <Button
                size="lg"
                className="h-13 w-full bg-gradient-to-r from-violet-600 to-purple-600 px-8 text-base font-semibold text-white shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 transition-all border-0 sm:w-auto"
                
              >
                <Link href="/login">
                  Start Optimizing Free <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-13 w-full border-white/10 px-8 text-base text-zinc-300 hover:bg-white/[0.04] sm:w-auto"
                
              >
                <Link href="#features">
                  See How It Works <ChevronRight className="ml-1 h-5 w-5" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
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

      {/* Bank Logos */}
      <section className="overflow-hidden border-b border-white/[0.04] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-8 text-center text-xs font-medium uppercase tracking-widest text-zinc-600">
            Supporting all major Indian banks
          </p>
          <div className="relative">
            <div className="animate-marquee flex gap-12">
              {[...INDIAN_BANKS, ...INDIAN_BANKS].map((bank, i) => (
                <div
                  key={`${bank.slug}-${i}`}
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/[0.04] p-1.5 grayscale opacity-40 hover:opacity-80 hover:grayscale-0 transition-all"
                >
                  <Image
                    src={getBankLogoUrl(bank.domain)}
                    alt={bank.name}
                    width={28}
                    height={28}
                    className="rounded"
                    unoptimized
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Everything you need to{" "}
              <span className="text-violet-400">maximize rewards</span>
            </h2>
            <p className="mt-4 text-lg text-zinc-400">
              Our AI engine compares all your cards instantly and finds the optimal
              one for every transaction.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 transition-colors hover:border-white/[0.1] hover:bg-white/[0.04]"
              >
                <div
                  className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg`}
                >
                  <feature.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-base font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-white/[0.04] bg-white/[0.01] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-12 text-center text-3xl font-bold text-white">
            Loved by <span className="text-violet-400">thousands</span> of users
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6"
              >
                <div className="mb-3 flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-zinc-300">
                  &ldquo;{t.content}&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-xs font-bold text-white">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{t.name}</p>
                    <p className="text-xs text-zinc-500">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-950/50 via-purple-950/50 to-[#07070A] p-12 sm:p-16">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.15),transparent_70%)]" />
            <div className="relative">
              <CreditCard className="mx-auto mb-6 h-12 w-12 text-violet-400" />
              <h2 className="text-3xl font-bold text-white sm:text-4xl">
                Start saving today
              </h2>
              <p className="mx-auto mt-4 max-w-md text-lg text-zinc-400">
                Join thousands of smart Indians who never leave rewards on the table.
              </p>
              <Button
                size="lg"
                className="mt-8 h-13 bg-gradient-to-r from-violet-600 to-purple-600 px-10 text-base font-semibold text-white shadow-xl shadow-violet-500/25 border-0"
                
              >
                <Link href="/login">
                  Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* Marquee animation */}
      <style jsx global>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}</style>
    </div>
  );
}
