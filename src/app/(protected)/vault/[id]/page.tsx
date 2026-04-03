"use client";

import { useState, use } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  IndianRupee,
  Star,
  Trophy,
  TrendingUp,
  Calculator,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CardVisual } from "@/components/card-visual";
import { useCard } from "@/hooks/use-cards";
import { formatINR } from "@/lib/constants";
import type { SimulationResult } from "@/types";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function CardDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: card, isLoading } = useCard(id);
  const [simMonthly, setSimMonthly] = useState(10000);
  const [simMonths, setSimMonths] = useState(12);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  const runSimulation = async () => {
    setSimLoading(true);
    try {
      const res = await fetch(`/api/cards/${id}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthlySpend: simMonthly, months: simMonths }),
      });
      const data = await res.json();
      if (data.success) setSimResult(data.data);
    } catch {
      // silently fail
    } finally {
      setSimLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    );
  }

  if (!card) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-zinc-500">Card not found</p>
        <Button  variant="outline" className="border-white/10 text-zinc-300">
          <Link href="/vault">← Back to Vault</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back */}
      <Link href="/vault" className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Vault
      </Link>

      <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
        {/* Card Visual */}
        <div>
          <CardVisual
            bankName={card.bankName}
            cardVariant={card.cardVariant}
            last4={card.last4}
            pointsBalance={card.pointsBalance}
          />

          {/* Quick Stats */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 text-zinc-500">
                <Star className="h-4 w-4" />
                <span className="text-xs">Points</span>
              </div>
              <p className="mt-1 text-xl font-bold text-white">
                {card.pointsBalance.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 text-zinc-500">
                <IndianRupee className="h-4 w-4" />
                <span className="text-xs">Month Spend</span>
              </div>
              <p className="mt-1 text-xl font-bold text-white">
                {formatINR(card.currentMonthSpend)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 text-zinc-500">
                <IndianRupee className="h-4 w-4" />
                <span className="text-xs">Annual Fee</span>
              </div>
              <p className="mt-1 text-xl font-bold text-white">
                {formatINR(card.annualFee)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 text-zinc-500">
                <Trophy className="h-4 w-4" />
                <span className="text-xs">Milestones</span>
              </div>
              <p className="mt-1 text-xl font-bold text-white">
                {card.milestones?.filter((m) => !m.isCompleted).length || 0} active
              </p>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-8">
          {/* Benefits Table */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6"
          >
            <h2 className="mb-4 text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-violet-400" /> Benefits
            </h2>
            {card.benefits && card.benefits.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow className="border-white/[0.06]">
                    <TableHead className="text-zinc-500">Category</TableHead>
                    <TableHead className="text-zinc-500">Type</TableHead>
                    <TableHead className="text-zinc-500">Rate</TableHead>
                    <TableHead className="text-zinc-500">Monthly Cap</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {card.benefits.map((b) => (
                    <TableRow key={b.id} className="border-white/[0.06]">
                      <TableCell className="text-white">
                        <Badge variant="secondary" className="bg-violet-500/10 text-violet-300 border-violet-500/20">
                          {b.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-zinc-300">{b.rewardType}</TableCell>
                      <TableCell className="text-zinc-300">{b.rate}%</TableCell>
                      <TableCell className="text-zinc-300">
                        {b.monthlyCapAmount ? formatINR(b.monthlyCapAmount) : "No cap"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-sm text-zinc-600">No benefits configured</p>
            )}
          </motion.div>

          {/* Milestones */}
          {card.milestones && card.milestones.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6"
            >
              <h2 className="mb-4 text-lg font-semibold text-white flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-400" /> Milestones
              </h2>
              <div className="space-y-4">
                {card.milestones.map((m) => {
                  const progress = Math.min((m.currentSpend / m.spendTarget) * 100, 100);
                  return (
                    <div key={m.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-zinc-300">{m.rewardDescription}</span>
                        <Badge
                          variant={m.isCompleted ? "default" : "secondary"}
                          className={m.isCompleted ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-white/[0.04] text-zinc-500"}
                        >
                          {m.isCompleted ? "Completed" : `${formatINR(m.spendTarget - m.currentSpend)} left`}
                        </Badge>
                      </div>
                      <Progress
                        value={progress}
                        className="h-2 bg-white/[0.06]"
                      />
                      <p className="text-xs text-zinc-600">
                        {formatINR(m.currentSpend)} / {formatINR(m.spendTarget)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Spend Simulator */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6"
          >
            <h2 className="mb-4 text-lg font-semibold text-white flex items-center gap-2">
              <Calculator className="h-5 w-5 text-cyan-400" /> Spend Simulator
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label className="text-zinc-400 text-sm">Monthly Spend (₹)</Label>
                <Input
                  type="number"
                  value={simMonthly}
                  onChange={(e) => setSimMonthly(Number(e.target.value))}
                  className="mt-1.5 border-white/10 bg-white/[0.03] text-white"
                />
              </div>
              <div>
                <Label className="text-zinc-400 text-sm">Duration (months)</Label>
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={simMonths}
                  onChange={(e) => setSimMonths(Number(e.target.value))}
                  className="mt-1.5 border-white/10 bg-white/[0.03] text-white"
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={runSimulation}
                  disabled={simLoading}
                  className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white border-0"
                >
                  {simLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calculator className="mr-2 h-4 w-4" />}
                  Simulate
                </Button>
              </div>
            </div>

            {simResult && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-6 space-y-4"
              >
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-violet-500/10 border border-violet-500/20 p-4 text-center">
                    <p className="text-xs text-violet-300">Total Points</p>
                    <p className="text-xl font-bold text-white">{simResult.totalPoints.toLocaleString()}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-center">
                    <p className="text-xs text-emerald-300">Cashback</p>
                    <p className="text-xl font-bold text-white">{formatINR(simResult.totalCashback)}</p>
                  </div>
                  <div className="rounded-xl bg-cyan-500/10 border border-cyan-500/20 p-4 text-center">
                    <p className="text-xs text-cyan-300">Total Spend</p>
                    <p className="text-xl font-bold text-white">{formatINR(simResult.totalSpend)}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
