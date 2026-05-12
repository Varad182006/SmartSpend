"use client";

import { motion } from "framer-motion";
import { Sparkles, TrendingUp, Shield, Zap } from "lucide-react";

const featuresData = [
  {
    icon: Sparkles,
    title: "AI-Powered Recommendations",
    description:
      "Our AI analyzes your cards in real-time to find the best one for every purchase.",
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

export function FeaturesSection() {
  return (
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
          {featuresData.map((feature, i) => (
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
  );
}
