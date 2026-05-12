"use client";

import { motion } from "framer-motion";
import {
  Brain,
  Loader2,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  Lightbulb,
  AlertTriangle,
  BarChart3,
  Target,
  Sparkles,
  ArrowRight,
  IndianRupee,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useInsights, useGenerateInsights } from "@/hooks/use-insights";
import { formatINR } from "@/lib/utils/formatting";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const CHART_COLORS = [
  "hsl(262, 83%, 58%)",
  "hsl(180, 80%, 45%)",
  "hsl(142, 76%, 36%)",
  "hsl(38, 92%, 50%)",
  "hsl(0, 84%, 60%)",
];

export default function InsightsPage() {
  const { data: insights, isLoading } = useInsights();
  const generate = useGenerateInsights();

  const trendIcon = {
    increasing: <TrendingUp className="h-4 w-4 text-emerald-400" />,
    decreasing: <TrendingDown className="h-4 w-4 text-red-400" />,
    stable: <Minus className="h-4 w-4 text-zinc-400" />,
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Brain className="h-6 w-6 text-violet-400" /> AI Insights
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Deep financial intelligence powered by AI
          </p>
        </div>
        <Button
          onClick={() => generate.mutate()}
          disabled={generate.isPending}
          className="bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0 shadow-lg shadow-violet-500/20"
        >
          {generate.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          Generate with AI
        </Button>
      </div>

      {isLoading ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
            <p className="text-sm text-zinc-500">Analyzing your spending patterns...</p>
          </div>
        </div>
      ) : !insights ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex min-h-[50vh] flex-col items-center justify-center text-center"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 animate-float">
            <Brain className="h-8 w-8 text-violet-400" />
          </div>
          <h3 className="text-lg font-medium text-zinc-300">No insights yet</h3>
          <p className="mt-2 max-w-md text-sm text-zinc-600">
            Use the Smart Recommender a few times, then click &ldquo;Generate with AI&rdquo; for personalized financial insights.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Weekly Report */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6"
          >
            <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-violet-400" /> Weekly Report
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed mb-4">
              {insights.weeklyReport.summary}
            </p>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 text-center">
                <p className="text-xs text-zinc-500 mb-1">Total Spend</p>
                <p className="text-xl font-bold text-white">{formatINR(insights.weeklyReport.totalSpend)}</p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 text-center">
                <p className="text-xs text-zinc-500 mb-1">Total Savings</p>
                <p className="text-xl font-bold text-emerald-400">{formatINR(insights.weeklyReport.totalSavings)}</p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 text-center">
                <p className="text-xs text-zinc-500 mb-1">Top Category</p>
                <p className="text-xl font-bold text-violet-400">{insights.weeklyReport.topCategory}</p>
              </div>
            </div>

            {/* Highlights */}
            <div className="space-y-2">
              {insights.weeklyReport.highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                  <p className="text-xs text-zinc-400">{h}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Two-column: Suggestions + Behavior */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Optimization Suggestions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <Lightbulb className="h-5 w-5 text-amber-400" /> Optimization Suggestions
              </h2>
              <div className="space-y-3">
                {insights.optimizationSuggestions.length > 0 ? (
                  insights.optimizationSuggestions.map((s, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4 hover:bg-white/[0.04] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className="text-sm font-medium text-white">{s.title}</h4>
                        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] flex-shrink-0">
                          +{formatINR(s.potentialSavings)}
                        </Badge>
                      </div>
                      <p className="text-xs text-zinc-500 leading-relaxed">{s.description}</p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <Badge className="bg-violet-500/10 text-violet-300 border-violet-500/20 text-[10px]">
                          {s.cardName}
                        </Badge>
                        <Badge className="bg-white/[0.04] text-zinc-500 border-white/[0.06] text-[10px]">
                          {s.category}
                        </Badge>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-sm text-zinc-600 text-center py-6">No suggestions — you&apos;re optimizing well!</p>
                )}
              </div>
            </motion.div>

            {/* Behavior Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <BarChart3 className="h-5 w-5 text-cyan-400" /> Behavior Analysis
              </h2>

              {/* Spending Trend */}
              <div className="flex items-center gap-2 mb-4 rounded-lg bg-white/[0.03] border border-white/[0.06] p-3">
                {trendIcon[insights.behaviorAnalysis.spendingTrend]}
                <span className="text-sm text-zinc-300">
                  Spending is{" "}
                  <span className="font-medium text-white">{insights.behaviorAnalysis.spendingTrend}</span>
                </span>
                <span className="ml-auto text-xs text-zinc-500">
                  Avg: {formatINR(insights.behaviorAnalysis.averageTransaction)}
                </span>
              </div>

              {/* Category Chart */}
              <div className="h-48 mt-4">
                {insights.behaviorAnalysis.topCategories.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={insights.behaviorAnalysis.topCategories}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis
                        dataKey="category"
                        tick={{ fill: "#71717A", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#71717A", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#141419",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "12px",
                          color: "#fff",
                          fontSize: "12px",
                        }}
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        formatter={(value: any) => formatINR(Number(value))}
                      />
                      <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                        {insights.behaviorAnalysis.topCategories.map((_, i) => (
                          <motion.rect
                            key={i}
                            fill={CHART_COLORS[i % CHART_COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-zinc-600">
                    Not enough data
                  </div>
                )}
              </div>

              {/* Frequent Types */}
              <div className="mt-4 flex flex-wrap gap-2">
                {insights.behaviorAnalysis.frequentMerchantTypes.map((t) => (
                  <Badge key={t} className="bg-white/[0.04] text-zinc-400 border-white/[0.06] text-[10px]">
                    {t}
                  </Badge>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Missed Opportunities */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6 border-red-500/10"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-400" /> Missed Opportunities
              </h2>
              {insights.totalMissedValue > 0 && (
                <div className="flex items-center gap-1.5">
                  <IndianRupee className="h-4 w-4 text-red-400" />
                  <span className="text-lg font-bold text-red-400">{formatINR(insights.totalMissedValue)}</span>
                  <span className="text-xs text-zinc-500">total missed</span>
                </div>
              )}
            </div>

            {insights.missedOpportunities.length > 0 ? (
              <div className="space-y-3">
                {insights.missedOpportunities.map((m, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 rounded-xl bg-red-500/5 border border-red-500/10 p-4"
                  >
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-red-500/10">
                      <Target className="h-4 w-4 text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-200 truncate">{m.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className="bg-white/[0.04] text-zinc-500 text-[10px]">{m.category}</Badge>
                        <span className="text-xs text-zinc-600">
                          <ArrowRight className="inline h-3 w-3" /> {m.betterCard}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-red-400 flex-shrink-0">
                      -{formatINR(m.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Sparkles className="mx-auto h-8 w-8 text-emerald-400 mb-2" />
                <p className="text-sm text-zinc-300">No missed opportunities!</p>
                <p className="text-xs text-zinc-600 mt-1">You&apos;re using the right cards for your purchases.</p>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
