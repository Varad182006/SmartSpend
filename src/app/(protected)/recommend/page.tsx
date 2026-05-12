"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  CreditCard,
  IndianRupee,
  Star,
  TrendingUp,
  AlertTriangle,
  Trophy,
  Loader2,
  Zap,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CardVisual } from "@/components/shared/CardVisual";
import { useRecommend } from "@/hooks/use-recommendations";
import { useCards } from "@/hooks/use-cards";
import { CARD_CATEGORIES } from "@/lib/constants";
import { formatINR } from "@/lib/utils/formatting";
import { toast } from "sonner";

export default function RecommendPage() {
  const { data: cards } = useCards();
  const { status, text, result, error, recommend, reset } = useRecommend();
  const [purchaseText, setPurchaseText] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showReasoning, setShowReasoning] = useState(false);

  const handleSubmit = async () => {
    if (!purchaseText || !amount) {
      toast.error("Please enter purchase details and amount");
      return;
    }
    if (!cards || cards.length === 0) {
      toast.error("Please add cards to your vault first");
      return;
    }
    setSubmitted(true);
    setShowReasoning(false);
    await recommend({
      purchaseText,
      amount: Number(amount),
      category: category || undefined,
    });
  };

  const handleReset = () => {
    setSubmitted(false);
    setPurchaseText("");
    setAmount("");
    setCategory("");
    setShowReasoning(false);
    reset();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-violet-400" /> Smart Recommender
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Enter a purchase and AI will find the best card to maximize your rewards
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        {/* Input Form */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 space-y-5"
          >
            <div>
              <Label className="text-zinc-400 text-sm">What are you buying?</Label>
              <Textarea
                placeholder="e.g., Groceries from BigBasket, Flight tickets on MakeMyTrip..."
                value={purchaseText}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPurchaseText(e.target.value)}
                rows={3}
                className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600 resize-none"
              />
            </div>

            <div>
              <Label className="text-zinc-400 text-sm">Amount (₹)</Label>
              <div className="mt-1.5 relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-600" />
                <Input
                  type="number"
                  placeholder="5,000"
                  value={amount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAmount(e.target.value)}
                  className="pl-9 border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                />
              </div>
            </div>

            {/* Category Chips */}
            <div>
              <Label className="text-zinc-400 text-sm mb-2 block">Category</Label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setCategory("")}
                  className={`category-chip ${!category ? "active" : ""}`}
                >
                  🔮 Auto-detect
                </button>
                {CARD_CATEGORIES.slice(0, 8).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(category === c ? "" : c)}
                    className={`category-chip ${category === c ? "active" : ""}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={(status === "loading" && submitted) || status === "streaming"}
              className="w-full h-12 bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0 shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all"
            >
              {status === "streaming" ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" /> Get Recommendation
                </>
              )}
            </Button>

            {submitted && (
              <button
                onClick={handleReset}
                className="w-full text-center text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                ← New recommendation
              </button>
            )}

            {/* Card count indicator */}
            <div className="flex items-center gap-2 text-xs text-zinc-600">
              <CreditCard className="h-3.5 w-3.5" />
              {cards?.length || 0} cards in vault
              {(!cards || cards.length === 0) && (
                <span className="text-amber-500">— add cards first</span>
              )}
            </div>
          </motion.div>
        </div>

        {/* Results */}
        <div>
          {!submitted ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-[400px] flex-col items-center justify-center glass-card p-8 text-center border-dashed"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 animate-float">
                <Zap className="h-8 w-8 text-violet-400" />
              </div>
              <h3 className="text-lg font-medium text-zinc-300">Ready to recommend</h3>
              <p className="mt-2 max-w-sm text-sm text-zinc-600">
                Enter your purchase details and our AI will analyze all your cards to find the best one.
              </p>
            </motion.div>
          ) : status === "streaming" || (status === "loading" && submitted) ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 border-violet-500/20"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="h-2 w-2 rounded-full bg-violet-400 animate-pulse" />
                <span className="text-sm font-medium text-violet-300">AI is analyzing your cards...</span>
              </div>
              {/* Skeleton while loading */}
              {!text && (
                <div className="space-y-3">
                  <div className="h-4 w-3/4 rounded bg-white/[0.04] animate-pulse" />
                  <div className="h-4 w-1/2 rounded bg-white/[0.04] animate-pulse" />
                  <div className="h-4 w-2/3 rounded bg-white/[0.04] animate-pulse" />
                </div>
              )}
              {text && (
                <div className="prose prose-sm prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap text-sm text-zinc-300 font-mono bg-transparent border-0 p-0">
                    <span>{text}</span>
                    <span className="typing-cursor" />
                  </pre>
                </div>
              )}
            </motion.div>
          ) : status === "error" ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-6 border-red-500/20 text-center"
            >
              <AlertTriangle className="mx-auto h-8 w-8 text-red-400 mb-2" />
              <p className="text-sm text-red-300">{error || "Something went wrong"}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="mt-4 border-red-500/20 text-red-300 hover:bg-red-500/10"
              >
                Try Again
              </Button>
            </motion.div>
          ) : result ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Winner Card */}
              <div className="glass-card-glow p-6 neon-emerald">
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/20">
                    <Star className="h-4 w-4 text-emerald-400" />
                  </div>
                  <span className="text-sm font-semibold text-emerald-300">Best Card for This Purchase</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <CardVisual
                    bankName={result.winner.bankName}
                    cardVariant={result.winner.cardVariant}
                    compact
                    className="sm:w-48 flex-shrink-0"
                  />
                  <div className="flex-1 space-y-3">
                    <h3 className="text-lg font-bold text-white">
                      {result.winner.bankName} {result.winner.cardVariant}
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl bg-white/[0.04] p-3 text-center border border-white/[0.06]">
                        <Star className="mx-auto h-4 w-4 text-violet-400 mb-1" />
                        <p className="text-lg font-bold text-white">{result.winner.pointsEarned}</p>
                        <p className="text-[10px] text-zinc-500">Points</p>
                      </div>
                      <div className="rounded-xl bg-white/[0.04] p-3 text-center border border-white/[0.06]">
                        <IndianRupee className="mx-auto h-4 w-4 text-emerald-400 mb-1" />
                        <p className="text-lg font-bold text-white">{formatINR(result.winner.cashbackValue)}</p>
                        <p className="text-[10px] text-zinc-500">Cashback</p>
                      </div>
                      <div className="rounded-xl bg-white/[0.04] p-3 text-center border border-white/[0.06]">
                        <TrendingUp className="mx-auto h-4 w-4 text-cyan-400 mb-1" />
                        <p className="text-lg font-bold text-white">{result.winner.rewardRate}%</p>
                        <p className="text-[10px] text-zinc-500">Rate</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Reasoning — Collapsible */}
                <div className="mt-4">
                  <button
                    onClick={() => setShowReasoning(!showReasoning)}
                    className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-300 transition-colors"
                  >
                    {showReasoning ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    AI Reasoning
                  </button>
                  <AnimatePresence>
                    {showReasoning && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="mt-2 text-xs leading-relaxed text-zinc-400 p-3 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                          {result.winner.reasoning}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Category */}
              <div className="flex items-center gap-2">
                <Badge className="bg-violet-500/10 text-violet-300 border-violet-500/20">
                  {result.category}
                </Badge>
              </div>

              {/* Alternatives Table */}
              {result.alternatives.length > 0 && (
                <div className="glass-card p-6">
                  <h3 className="mb-4 text-sm font-semibold text-zinc-300">Ranked Alternatives</h3>
                  <div className="space-y-3">
                    {result.alternatives.map((alt, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center gap-4 rounded-xl bg-white/[0.02] p-4 border border-white/[0.04] hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-xs font-bold text-zinc-400">
                          #{i + 2}
                        </div>
                        <CardVisual bankName={alt.bankName} cardVariant={alt.cardVariant} compact className="w-28 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            {alt.bankName} {alt.cardVariant}
                          </p>
                          <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{alt.reasoning}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-bold text-white">{alt.pointsEarned} pts</p>
                          <p className="text-xs text-emerald-400">{formatINR(alt.cashbackValue)}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Future Value */}
              {result.futureValue && (
                <div className="glass-card p-6 border-cyan-500/10">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="h-5 w-5 text-cyan-400" />
                    <span className="text-sm font-semibold text-cyan-300">Future Value Projection</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div className="rounded-xl bg-white/[0.04] p-3 text-center border border-white/[0.06]">
                      <p className="text-xs text-zinc-500">Monthly</p>
                      <p className="text-lg font-bold text-white">{formatINR(result.futureValue.monthly)}</p>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] p-3 text-center border border-white/[0.06]">
                      <p className="text-xs text-zinc-500">Yearly</p>
                      <p className="text-lg font-bold text-white">{formatINR(result.futureValue.yearly)}</p>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400">{result.futureValue.description}</p>
                </div>
              )}

              {/* Milestone Alert */}
              {result.milestoneAlert?.hasAlert && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-card p-6 border-amber-500/20 animate-glow-border"
                  style={{ borderColor: "rgba(245, 158, 11, 0.3)" }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="h-5 w-5 text-amber-400" />
                    <span className="text-sm font-semibold text-amber-300">Milestone Alert!</span>
                  </div>
                  <p className="text-sm text-zinc-300">{result.milestoneAlert.message}</p>
                </motion.div>
              )}
            </motion.div>
          ) : text ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-6"
            >
              <pre className="whitespace-pre-wrap text-sm text-zinc-300 font-mono">
                {text}
              </pre>
            </motion.div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
