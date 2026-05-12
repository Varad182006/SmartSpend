"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  Lightbulb,
  Loader2,
  X,
  Trophy,
  Clock,
  Gift,
  TrendingUp,
  Sparkles,
  AlertTriangle,
  RefreshCw,
  Zap,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  useOpportunities,
  useDismissOpportunity,
  useGenerateOpportunities,
} from "@/hooks/use-opportunities";
import { usePusher } from "@/hooks/use-pusher";
import { useQueryClient } from "@tanstack/react-query";
import { formatINR } from "@/lib/utils/formatting";

const typeIcons: Record<string, typeof Trophy> = {
  milestone_near: Trophy,
  points_expiry: Clock,
  bonus_offer: Gift,
  spend_optimization: TrendingUp,
  new_benefit: Sparkles,
};

const urgencyStyles: Record<string, { badge: string; border: string; bg: string; glow: string }> = {
  high: {
    badge: "bg-red-500/10 text-red-400 border-red-500/20",
    border: "border-red-500/20",
    bg: "bg-red-500/5",
    glow: "animate-pulse-red",
  },
  medium: {
    badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    border: "border-amber-500/20",
    bg: "bg-amber-500/5",
    glow: "",
  },
  low: {
    badge: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    border: "border-blue-500/20",
    bg: "bg-blue-500/5",
    glow: "",
  },
};

function CountdownTimer({ expiresAt }: { expiresAt: Date }) {
  const [timeLeft, setTimeLeft] = useState("");

  const calcTimeLeft = useCallback(() => {
    const diff = new Date(expiresAt).getTime() - Date.now();
    if (diff <= 0) return "Expired";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m ${secs}s`;
  }, [expiresAt]);

  useEffect(() => {
    setTimeLeft(calcTimeLeft());
    const interval = setInterval(() => {
      setTimeLeft(calcTimeLeft());
    }, 1000);
    return () => clearInterval(interval);
  }, [calcTimeLeft]);

  const isUrgent = new Date(expiresAt).getTime() - Date.now() < 3600000; // < 1 hour

  return (
    <div className={`flex items-center gap-1 text-xs font-mono ${isUrgent ? "text-red-400" : "text-amber-400"}`}>
      <Timer className={`h-3 w-3 ${isUrgent ? "animate-pulse" : ""}`} />
      {timeLeft}
    </div>
  );
}

export default function OpportunitiesPage() {
  const { data: session } = useSession();
  const { data: opportunities, isLoading } = useOpportunities();
  const dismiss = useDismissOpportunity();
  const generate = useGenerateOpportunities();
  const queryClient = useQueryClient();

  // Real-time — new opportunities
  usePusher(
    session?.user?.id ? `opportunities-${session.user.id}` : null,
    "new-opportunity",
    () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
    }
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Lightbulb className="h-6 w-6 text-amber-400" /> Opportunities Hub
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            AI-generated actions to maximize your credit card rewards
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
          Generate New
        </Button>
      </div>

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
        </div>
      ) : !opportunities || opportunities.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex min-h-[40vh] flex-col items-center justify-center text-center"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04]">
            <Lightbulb className="h-8 w-8 text-zinc-600" />
          </div>
          <h3 className="text-lg font-medium text-zinc-300">No opportunities yet</h3>
          <p className="mt-2 max-w-sm text-sm text-zinc-600">
            Click &ldquo;Generate New&rdquo; to let AI analyze your cards and find reward opportunities.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {opportunities.map((opp, i) => {
              const Icon = typeIcons[opp.type] || AlertTriangle;
              const styles = urgencyStyles[opp.urgency] || urgencyStyles.low;

              return (
                <motion.div
                  key={opp.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`glass-card p-5 ${styles.border} ${styles.bg} ${opp.urgency === "high" ? styles.glow : ""}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white/[0.06]">
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <Badge className={`${styles.badge} text-[10px]`}>
                          {opp.urgency.toUpperCase()}
                        </Badge>
                        <Badge className="bg-white/[0.04] text-zinc-500 border-white/[0.06] text-[10px]">
                          {opp.type.replace(/_/g, " ")}
                        </Badge>
                        {opp.expiresAt && (
                          <CountdownTimer expiresAt={opp.expiresAt} />
                        )}
                      </div>
                      <p className="text-sm text-zinc-200 leading-relaxed">
                        {opp.message}
                      </p>

                      {/* Estimated Value */}
                      {opp.estimatedValue && opp.estimatedValue > 0 && (
                        <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/15 px-3 py-1.5">
                          <Zap className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-xs text-zinc-400">Worth</span>
                          <span className="text-sm font-bold text-emerald-400">
                            {formatINR(opp.estimatedValue)}
                          </span>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="mt-3 flex items-center gap-2">
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0 text-xs h-8 px-4 shadow-lg shadow-violet-500/10"
                        >
                          <Zap className="mr-1.5 h-3 w-3" /> Use Now
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-zinc-500 hover:text-zinc-300 text-xs h-8"
                          onClick={() => dismiss.mutate(opp.id)}
                        >
                          Dismiss
                        </Button>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 flex-shrink-0 text-zinc-600 hover:text-zinc-300 hover:bg-white/[0.06]"
                      onClick={() => dismiss.mutate(opp.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
