"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Loader2,
  Download,
  IndianRupee,
  Star,
  CreditCard,
  AlertTriangle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardVisual } from "@/components/shared/CardVisual";
import { useMonthlyReport } from "@/hooks/use-reports";
import { formatINR } from "@/lib/utils/formatting";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function getMonthString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getMonthLabel(date: Date): string {
  return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export default function ReportsPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const monthStr = getMonthString(currentDate);
  const { data: report, isLoading } = useMonthlyReport(monthStr);

  const prevMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };

  const nextMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + 1);
    if (d <= new Date()) setCurrentDate(d);
  };

  const handleExport = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="h-6 w-6 text-emerald-400" /> Monthly Report
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Your monthly financial summary
          </p>
        </div>
        <Button
          onClick={handleExport}
          variant="outline"
          className="border-white/10 text-zinc-300 hover:bg-white/[0.04] no-print"
        >
          <Download className="mr-2 h-4 w-4" /> Export PDF
        </Button>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-center gap-4 mb-8 no-print">
        <Button
          variant="ghost"
          size="icon"
          onClick={prevMonth}
          className="text-zinc-400 hover:text-white"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-lg font-semibold text-white min-w-[200px] text-center">
          {getMonthLabel(currentDate)}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={nextMonth}
          disabled={getMonthString(new Date()) === monthStr}
          className="text-zinc-400 hover:text-white disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {isLoading ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
            <p className="text-sm text-zinc-500">Generating report...</p>
          </div>
        </div>
      ) : !report || report.totalRecommendations === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex min-h-[40vh] flex-col items-center justify-center text-center"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04]">
            <FileText className="h-8 w-8 text-zinc-600" />
          </div>
          <h3 className="text-lg font-medium text-zinc-300">No data for this month</h3>
          <p className="mt-2 max-w-md text-sm text-zinc-600">
            Use the Smart Recommender to track your purchases and see monthly reports.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              { label: "Total Spend", value: formatINR(report.totalSpend), icon: IndianRupee, color: "text-zinc-300", bg: "bg-white/[0.04]" },
              { label: "Rewards Earned", value: formatINR(report.totalRewards), icon: Star, color: "text-emerald-400", bg: "bg-emerald-500/10" },
              { label: "Recommendations", value: report.totalRecommendations.toString(), icon: Sparkles, color: "text-violet-400", bg: "bg-violet-500/10" },
              { label: "Missed Rewards", value: formatINR(report.missedRewards), icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-5 text-center"
              >
                <div className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-zinc-500 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Two-column: Category + Best Card */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Category Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <h3 className="text-sm font-semibold text-zinc-300 mb-4">Category Breakdown</h3>
              <div className="flex gap-6">
                <div className="h-52 w-52 flex-shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={report.categoryBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="amount"
                        nameKey="category"
                      >
                        {report.categoryBreakdown.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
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
                        formatter={(value: any) => formatINR(Number(value))}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-2">
                  {report.categoryBreakdown.map((cat) => (
                    <div key={cat.category} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full" style={{ background: cat.color }} />
                        <span className="text-zinc-300">{cat.category}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-zinc-500">{cat.percentage}%</span>
                        <span className="text-zinc-400 font-medium">{formatINR(cat.amount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Best Card of Month */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2 mb-4">
                <Trophy className="h-4 w-4 text-amber-400" /> Best Card of the Month
              </h3>
              {report.bestCard ? (
                <div className="space-y-4">
                  <CardVisual
                    bankName={report.bestCard.bankName}
                    cardVariant={report.bestCard.cardVariant}
                  />
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                      <p className="text-lg font-bold text-emerald-400">{formatINR(report.bestCard.totalCashback)}</p>
                      <p className="text-[10px] text-zinc-500">Cashback</p>
                    </div>
                    <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                      <p className="text-lg font-bold text-violet-400">{report.bestCard.totalPoints}</p>
                      <p className="text-[10px] text-zinc-500">Points</p>
                    </div>
                    <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                      <p className="text-lg font-bold text-white">{report.bestCard.timesUsed}</p>
                      <p className="text-[10px] text-zinc-500">Times Used</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-48 items-center justify-center text-sm text-zinc-600">
                  No card usage data this month.
                </div>
              )}
            </motion.div>
          </div>

          {/* Top Recommendations */}
          {report.topRecommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6"
            >
              <h3 className="text-sm font-semibold text-zinc-300 mb-4">Top Recommendations This Month</h3>
              <div className="space-y-2">
                {report.topRecommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center gap-3 rounded-xl bg-white/[0.02] border border-white/[0.04] p-3 hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-violet-500/10">
                      <CreditCard className="h-4 w-4 text-violet-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{rec.purchaseText}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-zinc-600">{rec.winnerCard?.bankName}</span>
                        <Badge className="bg-white/[0.04] text-zinc-500 text-[10px]">{rec.category}</Badge>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-medium text-white">{formatINR(rec.amount)}</p>
                      <p className="text-xs text-emerald-400">+{formatINR(rec.cashbackValue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Missed Rewards */}
          {report.missedRewards > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-6 border-red-500/10"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-400" /> Missed Rewards Estimate
                </h3>
                <span className="text-lg font-bold text-red-400">{formatINR(report.missedRewards)}</span>
              </div>
              <p className="mt-2 text-xs text-zinc-500">
                Estimated potential rewards you could have earned with optimal card usage for every transaction.
                Use the Smart Recommender for all purchases to minimize this.
              </p>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
