"use client";

import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  CreditCard,
  Star,
  IndianRupee,
  TrendingUp,
  Clock,
  Sparkles,
  Loader2,
  AlertTriangle,
  ArrowRight,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { ProgressRing } from "@/components/shared/ProgressRing";
import {
  useStats,
  useSavingsTrend,
  useCategorySpend,
  useCardPerformance,
  useRecentActivity,
  useMissedRewards,
} from "@/hooks/use-dashboard";
import { usePusher } from "@/hooks/use-pusher";
import { useQueryClient } from "@tanstack/react-query";
import { formatINR } from "@/lib/utils/formatting";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import Link from "next/link";

export default function DashboardPage() {
  const { data: session } = useSession();
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: savingsTrend } = useSavingsTrend();
  const { data: categorySpend } = useCategorySpend();
  const { data: cardPerformance } = useCardPerformance();
  const { data: recentActivity } = useRecentActivity();
  const { data: missedRewards } = useMissedRewards();
  const queryClient = useQueryClient();

  // Real-time updates
  usePusher(
    session?.user?.id ? `dashboard-${session.user.id}` : null,
    "new-recommendation",
    () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  );

  usePusher(
    session?.user?.id ? `dashboard-${session.user.id}` : null,
    "reward-update",
    () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  );

  const metricCards = [
    {
      label: "Total Savings",
      value: stats?.totalSavings || 0,
      icon: IndianRupee,
      color: "from-emerald-500 to-green-500",
      bg: "bg-emerald-500/10",
      glow: "neon-emerald",
      prefix: "₹",
    },
    {
      label: "Points Earned",
      value: stats?.totalPoints || 0,
      icon: Star,
      color: "from-violet-500 to-purple-500",
      bg: "bg-violet-500/10",
      glow: "neon-violet",
    },
    {
      label: "Active Cards",
      value: stats?.totalCards || 0,
      icon: CreditCard,
      color: "from-cyan-500 to-blue-500",
      bg: "bg-cyan-500/10",
      glow: "neon-cyan",
    },
    {
      label: "Recommendations",
      value: stats?.totalRecommendations || 0,
      icon: Sparkles,
      color: "from-amber-500 to-orange-500",
      bg: "bg-amber-500/10",
      glow: "neon-amber",
    },
  ];

  if (statsLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
          <p className="text-sm text-zinc-500">Loading your command center...</p>
        </div>
      </div>
    );
  }

  const optimizationScore = stats?.optimizationScore || 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Command Center</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Welcome back, {session?.user?.name || "User"}. Your real-time financial intelligence.
        </p>
      </div>

      {/* AI Score Card + Metric Cards Row */}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* AI Score Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="glass-card glass-card-hover p-6 flex flex-col items-center justify-center text-center"
        >
          <div className="mb-3">
            <ProgressRing value={optimizationScore} size={130} strokeWidth={8}>
              <span className="text-3xl font-bold text-white">{optimizationScore}%</span>
              <span className="text-[10px] text-zinc-500 mt-0.5">OPTIMIZED</span>
            </ProgressRing>
          </div>
          <p className="text-sm font-medium text-zinc-200">
            You optimized <span className="text-violet-400 font-bold">{optimizationScore}%</span> of your spending
          </p>
          <p className="text-xs text-zinc-600 mt-1">AI-powered spending analysis</p>
        </motion.div>

        {/* Metric Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {metricCards.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`glass-card glass-card-hover p-5 group cursor-default`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">{m.label}</span>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${m.bg} transition-transform group-hover:scale-110`}>
                  <m.icon className="h-5 w-5 text-white" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-white">
                <AnimatedCounter value={m.value} prefix={m.prefix} duration={1.5} />
              </p>
              <div className={`mt-2 h-0.5 w-full rounded-full bg-gradient-to-r ${m.color} opacity-30`} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Savings Trend — dual line */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h3 className="mb-4 text-sm font-semibold text-zinc-300 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-violet-400" /> Savings Trend
          </h3>
          <div className="h-64">
            {savingsTrend && savingsTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={savingsTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="month" tick={{ fill: "#71717A", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#71717A", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#141419",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px", color: "#71717A" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="savings"
                    name="With SmartSpend"
                    stroke="hsl(262, 83%, 58%)"
                    strokeWidth={2.5}
                    dot={{ fill: "hsl(262, 83%, 58%)", r: 3 }}
                    activeDot={{ r: 6, fill: "hsl(262, 83%, 58%)" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="withoutSmartSpend"
                    name="Without SmartSpend"
                    stroke="rgba(255,255,255,0.15)"
                    strokeWidth={1.5}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-sm text-zinc-600">
                <Zap className="h-8 w-8 text-zinc-700 mb-2" />
                No data yet. Make recommendations to see trends.
              </div>
            )}
          </div>
        </motion.div>

        {/* Category Spend Donut */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="mb-4 text-sm font-semibold text-zinc-300 flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-emerald-400" /> Category Breakdown
          </h3>
          <div className="h-64">
            {categorySpend && categorySpend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categorySpend}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="amount"
                    nameKey="category"
                  >
                    {categorySpend.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#141419",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={((value: any, name: any, props: any) => {
                      const rate = props?.payload?.rewardRate;
                      return [
                        `${formatINR(Number(value))}${rate ? ` (${rate}% rewards)` : ""}`,
                        name,
                      ];
                    }) as any}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-sm text-zinc-600">
                <IndianRupee className="h-8 w-8 text-zinc-700 mb-2" />
                No category data yet.
              </div>
            )}
          </div>
          {/* Legend */}
          {categorySpend && categorySpend.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {categorySpend.slice(0, 5).map((c) => (
                <div key={c.category} className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full" style={{ background: c.fill }} />
                  <span className="text-[10px] text-zinc-500">{c.category}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Card Performance + Live Activity + Missed Rewards */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Card Performance Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h3 className="mb-4 text-sm font-semibold text-zinc-300 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-cyan-400" /> Card Performance
          </h3>
          <div className="h-64">
            {cardPerformance && cardPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cardPerformance} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis type="number" tick={{ fill: "#71717A", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="cardName" tick={{ fill: "#71717A", fontSize: 10 }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip
                    contentStyle={{
                      background: "#141419",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="cashback" fill="hsl(262, 83%, 58%)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-sm text-zinc-600">
                <CreditCard className="h-8 w-8 text-zinc-700 mb-2" />
                No card performance data yet.
              </div>
            )}
          </div>
        </motion.div>

        {/* Live Activity Feed */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <h3 className="mb-4 text-sm font-semibold text-zinc-300 flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-400" /> Live Activity
            <span className="ml-auto flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
          </h3>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
            {recentActivity && recentActivity.length > 0 ? (
              recentActivity.map((rec, i) => (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 rounded-xl bg-white/[0.02] border border-white/[0.04] p-3 hover:bg-white/[0.04] transition-colors"
                >
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-violet-500/10">
                    <Sparkles className="h-4 w-4 text-violet-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{rec.purchaseText}</p>
                    <p className="text-xs text-zinc-600">
                      {rec.winnerCard?.bankName} · {formatINR(rec.amount)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">
                      +{formatINR(rec.cashbackValue)}
                    </Badge>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="flex h-48 flex-col items-center justify-center text-sm text-zinc-600">
                <Clock className="h-8 w-8 text-zinc-700 mb-2" />
                No recent activity.
              </div>
            )}
          </div>
        </motion.div>

        {/* Missed Rewards Panel */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-6 border-red-500/10"
        >
          <h3 className="mb-4 text-sm font-semibold text-zinc-300 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-400" /> Missed Rewards
          </h3>

          {missedRewards && missedRewards.total > 0 ? (
            <div className="space-y-4">
              <div className="text-center py-3">
                <p className="text-3xl font-bold text-red-400">
                  {formatINR(missedRewards.total)}
                </p>
                <p className="text-xs text-zinc-500 mt-1">lost this month</p>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                {missedRewards.items.slice(0, 5).map((item, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-red-500/5 border border-red-500/10 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-zinc-300 truncate">{item.description}</p>
                      <p className="text-[10px] text-zinc-600">{item.category}</p>
                    </div>
                    <span className="text-xs font-medium text-red-400 flex-shrink-0 ml-2">
                      -{formatINR(item.amount)}
                    </span>
                  </div>
                ))}
              </div>

              <Link href="/insights">
                <Button
                  size="sm"
                  className="w-full bg-gradient-to-r from-red-600/80 to-red-500/80 text-white border-0 hover:from-red-600 hover:to-red-500"
                >
                  Fix Behavior <ArrowRight className="ml-2 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex h-48 flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10">
                <Sparkles className="h-6 w-6 text-emerald-400" />
              </div>
              <p className="text-sm text-zinc-300">You&apos;re doing great!</p>
              <p className="text-xs text-zinc-600 mt-1">No missed rewards detected.</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
