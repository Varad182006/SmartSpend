"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  IndianRupee,
  Star,
  TrendingUp,
  CreditCard,
  Trophy,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CardVisual } from "@/components/shared/CardVisual";
import { useCards } from "@/hooks/use-cards";
import { CARD_CATEGORIES } from "@/lib/constants";
import { formatINR } from "@/lib/utils/formatting";
import type { SimulatorCardResult } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const CHART_COLORS = [
  "hsl(262, 83%, 58%)",
  "hsl(180, 80%, 45%)",
  "hsl(142, 76%, 36%)",
  "hsl(38, 92%, 50%)",
  "hsl(0, 84%, 60%)",
  "hsl(200, 80%, 50%)",
  "hsl(300, 60%, 50%)",
];

export default function SimulatorPage() {
  const { data: cards, isLoading } = useCards();
  const [amount, setAmount] = useState(5000);
  const [category, setCategory] = useState("Dining");

  // Client-side calculation
  const results = useMemo<SimulatorCardResult[]>(() => {
    if (!cards || cards.length === 0) return [];

    return cards
      .map((card) => {
        // Find the best matching benefit
        const benefit = card.benefits.find(
          (b) => b.category.toLowerCase() === category.toLowerCase()
        );
        const otherBenefit = card.benefits.find(
          (b) => b.category.toLowerCase() === "other"
        );

        const applicableBenefit = benefit || otherBenefit;
        const rate = applicableBenefit?.rate || 0;
        const rewardType = applicableBenefit?.rewardType || "Points";

        let pointsEarned = 0;
        let cashbackValue = 0;

        if (rewardType === "Cashback") {
          cashbackValue = amount * (rate / 100);
          pointsEarned = 0;
        } else {
          pointsEarned = Math.round(amount * (rate / 100));
          cashbackValue = pointsEarned * 0.25; // ~₹0.25 per point
        }

        // Check monthly cap
        if (applicableBenefit?.monthlyCapAmount) {
          const remainingCap = Math.max(0, applicableBenefit.monthlyCapAmount - card.currentMonthSpend * (rate / 100));
          cashbackValue = Math.min(cashbackValue, remainingCap);
        }

        // Milestone impact
        let milestoneImpact: SimulatorCardResult["milestoneImpact"] = null;
        const activeMilestone = card.milestones.find((m) => !m.isCompleted);
        if (activeMilestone) {
          const afterSpend = card.currentMonthSpend + amount;
          milestoneImpact = {
            target: activeMilestone.spendTarget,
            currentSpend: card.currentMonthSpend,
            afterSpend: afterSpend,
            reward: activeMilestone.rewardDescription,
            willComplete: afterSpend >= activeMilestone.spendTarget,
          };
        }

        return {
          cardId: card.id,
          bankName: card.bankName,
          cardVariant: card.cardVariant,
          pointsEarned,
          cashbackValue: Math.round(cashbackValue),
          rewardRate: rate,
          bestCategory: getBestCategory(card),
          milestoneImpact,
        };
      })
      .sort((a, b) => b.cashbackValue - a.cashbackValue || b.pointsEarned - a.pointsEarned);
  }, [cards, amount, category]);

  const bestResult = results[0];

  function getBestCategory(card: { benefits: { category: string; rate: number }[] }): string {
    if (card.benefits.length === 0) return "General";
    return [...card.benefits].sort((a, b) => b.rate - a.rate)[0].category;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Calculator className="h-6 w-6 text-cyan-400" /> Spend Simulator
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Test spending scenarios and compare rewards across all your cards
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[350px_1fr]">
        {/* Input Panel */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 space-y-6 sticky top-24"
          >
            {/* Amount Slider */}
            <div>
              <Label className="text-zinc-400 text-sm">Spend Amount</Label>
              <div className="mt-2 relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-600" />
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                  className="pl-9 border-white/10 bg-white/[0.03] text-white text-lg font-bold h-12"
                />
              </div>
              <input
                type="range"
                min={100}
                max={100000}
                step={100}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="mt-3 w-full accent-violet-500 h-1.5 bg-white/[0.06] rounded-full appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-600 mt-1">
                <span>₹100</span>
                <span>₹1,00,000</span>
              </div>
            </div>

            {/* Category Chips */}
            <div>
              <Label className="text-zinc-400 text-sm mb-2 block">Category</Label>
              <div className="flex flex-wrap gap-2">
                {CARD_CATEGORIES.slice(0, 10).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`category-chip ${category === c ? "active" : ""}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick amounts */}
            <div>
              <Label className="text-zinc-400 text-sm mb-2 block">Quick Amount</Label>
              <div className="grid grid-cols-3 gap-2">
                {[1000, 2500, 5000, 10000, 25000, 50000].map((v) => (
                  <Button
                    key={v}
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(v)}
                    className={`h-8 text-xs ${amount === v
                      ? "bg-violet-500/15 border-violet-500/30 text-violet-300"
                      : "border-white/10 text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    {formatINR(v)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Card count */}
            <div className="flex items-center gap-2 text-xs text-zinc-600">
              <CreditCard className="h-3.5 w-3.5" />
              Comparing {cards?.length || 0} cards
            </div>
          </motion.div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {!cards || cards.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-[400px] flex-col items-center justify-center glass-card p-8 text-center"
            >
              <CreditCard className="h-12 w-12 text-zinc-600 mb-4" />
              <h3 className="text-lg font-medium text-zinc-300">No cards to compare</h3>
              <p className="text-sm text-zinc-600 mt-1">Add cards to your vault first.</p>
            </motion.div>
          ) : (
            <>
              {/* Best Card Highlight */}
              {bestResult && (
                <motion.div
                  key={`${bestResult.cardId}-${amount}-${category}`}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-card-glow p-6 neon-emerald"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="h-5 w-5 text-emerald-400" />
                    <span className="text-sm font-semibold text-emerald-300">Best Card for {category}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <CardVisual
                      bankName={bestResult.bankName}
                      cardVariant={bestResult.cardVariant}
                      compact
                      className="sm:w-40 flex-shrink-0"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white">
                        {bestResult.bankName} {bestResult.cardVariant}
                      </h3>
                      <div className="grid grid-cols-3 gap-3 mt-3">
                        <div className="rounded-xl bg-white/[0.04] p-3 text-center border border-white/[0.06]">
                          <Star className="mx-auto h-4 w-4 text-violet-400 mb-1" />
                          <p className="text-lg font-bold text-white">{bestResult.pointsEarned}</p>
                          <p className="text-[10px] text-zinc-500">Points</p>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] p-3 text-center border border-white/[0.06]">
                          <IndianRupee className="mx-auto h-4 w-4 text-emerald-400 mb-1" />
                          <p className="text-lg font-bold text-white">{formatINR(bestResult.cashbackValue)}</p>
                          <p className="text-[10px] text-zinc-500">Cashback</p>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] p-3 text-center border border-white/[0.06]">
                          <TrendingUp className="mx-auto h-4 w-4 text-cyan-400 mb-1" />
                          <p className="text-lg font-bold text-white">{bestResult.rewardRate}%</p>
                          <p className="text-[10px] text-zinc-500">Rate</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Milestone Impact */}
                  {bestResult.milestoneImpact && (
                    <div className="mt-4 rounded-xl bg-white/[0.03] border border-white/[0.06] p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Trophy className={`h-4 w-4 ${bestResult.milestoneImpact.willComplete ? "text-amber-400" : "text-zinc-500"}`} />
                        <span className="text-xs font-medium text-zinc-300">Milestone Impact</span>
                        {bestResult.milestoneImpact.willComplete && (
                          <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px]">
                            🎉 Will Complete!
                          </Badge>
                        )}
                      </div>
                      <Progress
                        value={Math.min(100, (bestResult.milestoneImpact.afterSpend / bestResult.milestoneImpact.target) * 100)}
                        className="h-2 mb-2"
                      />
                      <div className="flex justify-between text-[10px] text-zinc-500">
                        <span>{formatINR(bestResult.milestoneImpact.afterSpend)} after this spend</span>
                        <span>Target: {formatINR(bestResult.milestoneImpact.target)}</span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">Reward: {bestResult.milestoneImpact.reward}</p>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Comparison Chart */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-6"
              >
                <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2 mb-4">
                  <CreditCard className="h-4 w-4 text-cyan-400" /> All Cards Comparison
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={results} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis
                        type="number"
                        tick={{ fill: "#71717A", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        tickFormatter={(v: any) => `₹${v}`}
                      />
                      <YAxis
                        type="category"
                        dataKey="cardVariant"
                        tick={{ fill: "#71717A", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        width={100}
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
                        formatter={(value: any) => [`${formatINR(Number(value))}`, "Cashback"]}
                      />
                      <Bar dataKey="cashbackValue" radius={[0, 6, 6, 0]}>
                        {results.map((_, i) => (
                          <Cell key={i} fill={i === 0 ? "hsl(142, 76%, 36%)" : CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Detailed Table */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-6"
              >
                <h3 className="text-sm font-semibold text-zinc-300 mb-4">Detailed Comparison</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06]">
                        <th className="text-left py-2 text-xs text-zinc-500 font-medium">Card</th>
                        <th className="text-right py-2 text-xs text-zinc-500 font-medium">Rate</th>
                        <th className="text-right py-2 text-xs text-zinc-500 font-medium">Points</th>
                        <th className="text-right py-2 text-xs text-zinc-500 font-medium">Cashback</th>
                        <th className="text-right py-2 text-xs text-zinc-500 font-medium">Milestone</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((r, i) => (
                        <tr key={r.cardId} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              {i === 0 && <Star className="h-3.5 w-3.5 text-emerald-400" />}
                              <div>
                                <p className={`text-sm ${i === 0 ? "text-white font-medium" : "text-zinc-300"}`}>
                                  {r.bankName}
                                </p>
                                <p className="text-[10px] text-zinc-600">{r.cardVariant}</p>
                              </div>
                            </div>
                          </td>
                          <td className="text-right py-3 text-zinc-400">{r.rewardRate}%</td>
                          <td className="text-right py-3 text-zinc-400">{r.pointsEarned}</td>
                          <td className="text-right py-3">
                            <span className={i === 0 ? "text-emerald-400 font-medium" : "text-zinc-400"}>
                              {formatINR(r.cashbackValue)}
                            </span>
                          </td>
                          <td className="text-right py-3">
                            {r.milestoneImpact ? (
                              r.milestoneImpact.willComplete ? (
                                <Badge className="bg-amber-500/10 text-amber-400 text-[10px]">🎉 Complete</Badge>
                              ) : (
                                <span className="text-[10px] text-zinc-500">
                                  {Math.round((r.milestoneImpact.afterSpend / r.milestoneImpact.target) * 100)}%
                                </span>
                              )
                            ) : (
                              <span className="text-[10px] text-zinc-600">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
