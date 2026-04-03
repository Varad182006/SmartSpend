"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  Plus,
  CreditCard,
  Trash2,
  Edit3,
  Loader2,
  Search,
  IndianRupee,
  Trophy,
  Star,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CardVisual } from "@/components/card-visual";
import { useCards, useCreateCard, useDeleteCard } from "@/hooks/use-cards";
import { usePusher } from "@/hooks/use-pusher";
import { INDIAN_BANKS, CARD_CATEGORIES, REWARD_TYPES, formatINR } from "@/lib/constants";
import type { CreateCardInput } from "@/lib/validations";
import type { PusherCardEvent, CardWithRelations } from "@/types";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";

function getCardROI(card: CardWithRelations): number {
  if (card.annualFee === 0) return 100;
  const totalRewards = card.pointsBalance * 0.25; // Approx ₹0.25 per point
  return Math.round((totalRewards / Math.max(card.annualFee, 1)) * 100);
}

function getBestCategory(card: CardWithRelations): string {
  if (card.benefits.length === 0) return "General";
  const sorted = [...card.benefits].sort((a, b) => b.rate - a.rate);
  return sorted[0].category;
}

export default function VaultPage() {
  const { data: session } = useSession();
  const { data: cards, isLoading } = useCards();
  const createCard = useCreateCard();
  const deleteCard = useDeleteCard();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  // Real-time sync
  usePusher<PusherCardEvent>(
    session?.user?.id ? `vault-${session.user.id}` : null,
    "card-event",
    () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
    }
  );

  // Form state
  const [form, setForm] = useState<CreateCardInput>({
    bankName: "",
    cardVariant: "",
    last4: "",
    annualFee: 0,
    billingDay: 1,
    pointsBalance: 0,
    currentMonthSpend: 0,
    benefits: [{ category: "Other", rewardType: "Points", rate: 1, monthlyCapAmount: null }],
    milestones: [],
  });

  const filteredCards = (cards || []).filter(
    (c) =>
      c.bankName.toLowerCase().includes(search.toLowerCase()) ||
      c.cardVariant.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!form.bankName || !form.cardVariant) {
      toast.error("Bank name and card variant are required");
      return;
    }
    await createCard.mutateAsync(form);
    setDialogOpen(false);
    setForm({
      bankName: "",
      cardVariant: "",
      last4: "",
      annualFee: 0,
      billingDay: 1,
      pointsBalance: 0,
      currentMonthSpend: 0,
      benefits: [{ category: "Other", rewardType: "Points", rate: 1, monthlyCapAmount: null }],
      milestones: [],
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-violet-400" /> Card Vault
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage your credit cards, benefits, and milestones
          </p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={
              <Button className="bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0 shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-shadow">
                <Plus className="mr-2 h-4 w-4" /> Add Card
              </Button>
            }
          />
          <DialogContent className="max-h-[90vh] overflow-y-auto bg-[#0E0E14] border-white/10 text-white sm:max-w-lg backdrop-blur-xl">
            <DialogHeader>
              <DialogTitle className="text-white">Add Credit Card</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {/* Bank */}
              <div>
                <Label className="text-zinc-400">Bank</Label>
                <Select value={form.bankName} onValueChange={(v) => setForm({ ...form, bankName: v ?? "" })}>
                  <SelectTrigger className="mt-1.5 border-white/10 bg-white/[0.03] text-white">
                    <SelectValue placeholder="Select bank" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1A1A22] border-white/10">
                    {INDIAN_BANKS.map((bank) => (
                      <SelectItem key={bank.slug} value={bank.name} className="text-zinc-200 focus:bg-white/[0.06] focus:text-white">
                        {bank.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* Card Variant */}
              <div>
                <Label className="text-zinc-400">Card Variant</Label>
                <Input
                  placeholder="e.g., Regalia Gold, Millennia"
                  value={form.cardVariant}
                  onChange={(e) => setForm({ ...form, cardVariant: e.target.value })}
                  className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                />
              </div>
              {/* Last 4 + Annual Fee */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-zinc-400">Last 4 Digits</Label>
                  <Input
                    placeholder="1234"
                    maxLength={4}
                    value={form.last4 || ""}
                    onChange={(e) => setForm({ ...form, last4: e.target.value.replace(/\D/g, "") })}
                    className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                  />
                </div>
                <div>
                  <Label className="text-zinc-400">Annual Fee (₹)</Label>
                  <Input
                    type="number"
                    value={form.annualFee}
                    onChange={(e) => setForm({ ...form, annualFee: Number(e.target.value) })}
                    className="mt-1.5 border-white/10 bg-white/[0.03] text-white"
                  />
                </div>
              </div>
              {/* Points + Month Spend */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-zinc-400">Points Balance</Label>
                  <Input
                    type="number"
                    value={form.pointsBalance}
                    onChange={(e) => setForm({ ...form, pointsBalance: Number(e.target.value) })}
                    className="mt-1.5 border-white/10 bg-white/[0.03] text-white"
                  />
                </div>
                <div>
                  <Label className="text-zinc-400">This Month Spend (₹)</Label>
                  <Input
                    type="number"
                    value={form.currentMonthSpend}
                    onChange={(e) => setForm({ ...form, currentMonthSpend: Number(e.target.value) })}
                    className="mt-1.5 border-white/10 bg-white/[0.03] text-white"
                  />
                </div>
              </div>

              {/* Benefits */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-zinc-400">Benefits</Label>
                  <button
                    onClick={() =>
                      setForm({
                        ...form,
                        benefits: [...form.benefits, { category: "Other", rewardType: "Points", rate: 1, monthlyCapAmount: null }],
                      })
                    }
                    className="text-xs text-violet-400 hover:text-violet-300"
                  >
                    + Add Benefit
                  </button>
                </div>
                {form.benefits.map((b, i) => (
                  <div key={i} className="mb-2 grid grid-cols-4 gap-2">
                    <Select
                      value={b.category}
                      onValueChange={(v) => {
                        const updated = [...form.benefits];
                        updated[i] = { ...updated[i], category: v ?? "Other" };
                        setForm({ ...form, benefits: updated });
                      }}
                    >
                      <SelectTrigger className="border-white/10 bg-white/[0.03] text-white text-xs h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1A1A22] border-white/10">
                        {CARD_CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c} className="text-zinc-200 text-xs focus:bg-white/[0.06]">
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={b.rewardType}
                      onValueChange={(v) => {
                        const updated = [...form.benefits];
                        updated[i] = { ...updated[i], rewardType: v ?? "Points" };
                        setForm({ ...form, benefits: updated });
                      }}
                    >
                      <SelectTrigger className="border-white/10 bg-white/[0.03] text-white text-xs h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1A1A22] border-white/10">
                        {REWARD_TYPES.map((r) => (
                          <SelectItem key={r} value={r} className="text-zinc-200 text-xs focus:bg-white/[0.06]">
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      step="0.1"
                      placeholder="Rate %"
                      value={b.rate}
                      onChange={(e) => {
                        const updated = [...form.benefits];
                        updated[i] = { ...updated[i], rate: Number(e.target.value) };
                        setForm({ ...form, benefits: updated });
                      }}
                      className="border-white/10 bg-white/[0.03] text-white text-xs h-9"
                    />
                    <button
                      onClick={() => setForm({ ...form, benefits: form.benefits.filter((_, j) => j !== i) })}
                      className="flex items-center justify-center text-red-400 hover:text-red-300 h-9"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Milestones */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-zinc-400">Milestones</Label>
                  <button
                    onClick={() =>
                      setForm({
                        ...form,
                        milestones: [...form.milestones, { spendTarget: 10000, rewardDescription: "", currentSpend: 0 }],
                      })
                    }
                    className="text-xs text-violet-400 hover:text-violet-300"
                  >
                    + Add Milestone
                  </button>
                </div>
                {form.milestones.map((m, i) => (
                  <div key={i} className="mb-2 grid grid-cols-3 gap-2">
                    <Input
                      type="number"
                      placeholder="Target ₹"
                      value={m.spendTarget}
                      onChange={(e) => {
                        const updated = [...form.milestones];
                        updated[i] = { ...updated[i], spendTarget: Number(e.target.value) };
                        setForm({ ...form, milestones: updated });
                      }}
                      className="border-white/10 bg-white/[0.03] text-white text-xs h-9"
                    />
                    <Input
                      placeholder="Reward description"
                      value={m.rewardDescription}
                      onChange={(e) => {
                        const updated = [...form.milestones];
                        updated[i] = { ...updated[i], rewardDescription: e.target.value };
                        setForm({ ...form, milestones: updated });
                      }}
                      className="border-white/10 bg-white/[0.03] text-white text-xs h-9"
                    />
                    <button
                      onClick={() => setForm({ ...form, milestones: form.milestones.filter((_, j) => j !== i) })}
                      className="flex items-center justify-center text-red-400 hover:text-red-300 h-9"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <DialogClose
                  render={
                    <Button variant="outline" className="flex-1 border-white/10 text-zinc-300">
                      Cancel
                    </Button>
                  }
                />
                <Button
                  onClick={handleSubmit}
                  disabled={createCard.isPending}
                  className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0"
                >
                  {createCard.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  Add Card
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="mt-6 relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
        <Input
          placeholder="Search cards..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 border-white/10 bg-white/[0.02] text-white placeholder:text-zinc-600"
        />
      </div>

      {/* Cards Grid */}
      {isLoading ? (
        <div className="mt-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
        </div>
      ) : filteredCards.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-16 text-center"
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04]">
            <CreditCard className="h-8 w-8 text-zinc-600" />
          </div>
          <h3 className="text-lg font-medium text-zinc-300">No cards yet</h3>
          <p className="mt-1 text-sm text-zinc-600">
            Add your first credit card to start getting smart recommendations.
          </p>
        </motion.div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filteredCards.map((card, i) => {
              const roi = getCardROI(card);
              const bestCat = getBestCategory(card);

              return (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/vault/${card.id}`}>
                    <div className="group glass-card glass-card-glow p-5 transition-all hover:scale-[1.02]">
                      <CardVisual
                        bankName={card.bankName}
                        cardVariant={card.cardVariant}
                        last4={card.last4}
                        pointsBalance={card.pointsBalance}
                      />

                      {/* Card Intelligence */}
                      <div className="mt-4 space-y-3">
                        {/* ROI + Best Category */}
                        <div className="flex items-center gap-2">
                          <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-[10px]">
                            <TrendingUp className="h-2.5 w-2.5 mr-1" /> ROI {roi}%
                          </Badge>
                          <Badge className="bg-violet-500/10 text-violet-300 border-violet-500/20 text-[10px]">
                            <Sparkles className="h-2.5 w-2.5 mr-1" /> Best: {bestCat}
                          </Badge>
                        </div>

                        {/* Benefits summary */}
                        <div className="flex flex-wrap gap-1.5">
                          {card.benefits.slice(0, 3).map((b) => (
                            <Badge
                              key={b.id}
                              variant="secondary"
                              className="bg-white/[0.04] text-zinc-400 border-white/[0.06] text-[10px]"
                            >
                              {b.category} {b.rate}%
                            </Badge>
                          ))}
                          {card.benefits.length > 3 && (
                            <Badge variant="secondary" className="bg-white/[0.04] text-zinc-500 text-[10px]">
                              +{card.benefits.length - 3} more
                            </Badge>
                          )}
                        </div>

                        {/* Stats row */}
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1 text-zinc-500">
                            <Star className="h-3 w-3" />
                            {card.pointsBalance.toLocaleString()} pts
                          </div>
                          <div className="flex items-center gap-1 text-zinc-500">
                            <IndianRupee className="h-3 w-3" />
                            {formatINR(card.currentMonthSpend)} spent
                          </div>
                          {card.milestones.length > 0 && (
                            <div className="flex items-center gap-1 text-amber-500">
                              <Trophy className="h-3 w-3" />
                              {card.milestones.filter((m) => !m.isCompleted).length} active
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-3 flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-zinc-500 hover:text-red-400 hover:bg-red-500/10"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (confirm("Delete this card?")) {
                              deleteCard.mutate(card.id);
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-zinc-500 hover:text-violet-400 hover:bg-violet-500/10"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
