"use client";

import { useState, useEffect } from "react";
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
import { CardVisual } from "@/components/shared/CardVisual";
import { useCards, useCreateCard, useDeleteCard } from "@/hooks/use-cards";
import { usePusher } from "@/hooks/use-pusher";
import { INDIAN_BANKS, CARD_CATEGORIES, REWARD_TYPES } from "@/lib/constants";
import { formatINR } from "@/lib/utils/formatting";
import type { CreateCardInput } from "@/lib/validations";
import type { PusherCardEvent, CardWithRelations } from "@/types";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import { AVAILABLE_CARDS, AvailableCard } from "@/lib/available-cards";
import { Checkbox } from "@/components/ui/checkbox";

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

  const [selectedBankSlug, setSelectedBankSlug] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"mine" | "explore">("mine");
  const [selectedExploreBanks, setSelectedExploreBanks] = useState<string[]>([]);

  // Automatically switch to explore tab if user has no cards
  useEffect(() => {
    if (!isLoading && cards && cards.length === 0) {
      setActiveTab("explore");
    }
  }, [isLoading, cards]);

  const filteredCards = (cards || []).filter(
    (c) =>
      c.bankName.toLowerCase().includes(search.toLowerCase()) ||
      c.cardVariant.toLowerCase().includes(search.toLowerCase())
  );

  const filteredExploreCards = AVAILABLE_CARDS.filter((card) => {
    const matchesSearch =
      card.bankName.toLowerCase().includes(search.toLowerCase()) ||
      card.cardVariant.toLowerCase().includes(search.toLowerCase());
    const matchesBank = selectedExploreBanks.length === 0 || selectedExploreBanks.includes(card.bankSlug);
    return matchesSearch && matchesBank;
  });

  const variantsForSelectedBank = AVAILABLE_CARDS.filter(
    (c) => c.bankName === form.bankName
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

  const addFromCatalog = (card: AvailableCard) => {
    setForm({
      ...form,
      bankName: card.bankName,
      cardVariant: card.cardVariant,
      annualFee: card.joiningFee,
    });
    setDialogOpen(true);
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
                <Select
                  value={form.bankName}
                  onValueChange={(v) => {
                    const bank = INDIAN_BANKS.find((b) => b.name === v);
                    setForm({ ...form, bankName: v ?? "", cardVariant: "" });
                    setSelectedBankSlug(bank?.slug || "");
                  }}
                >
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
                <Select
                  disabled={!form.bankName}
                  value={form.cardVariant}
                  onValueChange={(v) => {
                    const catalogCard = AVAILABLE_CARDS.find(c => c.cardVariant === v && c.bankName === form.bankName);
                    setForm({
                      ...form,
                      cardVariant: v ?? "",
                      annualFee: catalogCard ? catalogCard.joiningFee : form.annualFee
                    });
                  }}
                >
                  <SelectTrigger className="mt-1.5 border-white/10 bg-white/[0.03] text-white">
                    <SelectValue placeholder={form.bankName ? "Select variant" : "Select bank first"} />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1A1A22] border-white/10">
                    {variantsForSelectedBank.length > 0 ? (
                      variantsForSelectedBank.map((variant) => (
                        <SelectItem key={variant.id} value={variant.cardVariant} className="text-zinc-200 focus:bg-white/[0.06] focus:text-white">
                          {variant.cardVariant}
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-2 text-xs text-zinc-500">No predefined variants found. Type manually below if needed.</div>
                    )}
                  </SelectContent>
                </Select>
                {!variantsForSelectedBank.length && form.bankName && (
                  <Input
                    placeholder="Or type manually (e.g., Regalia Gold)"
                    value={form.cardVariant}
                    onChange={(e) => setForm({ ...form, cardVariant: e.target.value })}
                    className="mt-2 border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                  />
                )}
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

      {/* Tabs */}
      <div className="mt-8 flex gap-4 border-b border-white/5">
        <button
          onClick={() => setActiveTab("mine")}
          className={`pb-4 text-sm font-medium transition-colors relative ${
            activeTab === "mine" ? "text-violet-400" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          My Cards
          {activeTab === "mine" && (
            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("explore")}
          className={`pb-4 text-sm font-medium transition-colors relative ${
            activeTab === "explore" ? "text-violet-400" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          Explore Best Cards
          <Badge className="ml-2 bg-violet-500/10 text-violet-400 border-violet-500/20 text-[10px] px-1.5 py-0">
            NEW
          </Badge>
          {activeTab === "explore" && (
            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-400" />
          )}
        </button>
      </div>

      {/* Search */}
      <div className="mt-6 relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
        <Input
          placeholder={activeTab === "mine" ? "Search your cards..." : "Search 100+ cards by name or bank..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 border-white/10 bg-white/[0.02] text-white placeholder:text-zinc-600"
        />
      </div>

      {activeTab === "mine" ? (
        <>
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
              <Button
                variant="outline"
                className="mt-6 border-white/10 text-zinc-300 hover:bg-white/5"
                onClick={() => setActiveTab("explore")}
              >
                Browse Popular Cards
              </Button>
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
        </>
      ) : (
        /* Explore Section */
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-8">
          {/* Filters Sidebar */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold text-white">Banks</h4>
                <button
                  onClick={() => setSelectedExploreBanks([])}
                  className="text-[10px] text-violet-400 hover:text-violet-300"
                >
                  Clear All
                </button>
              </div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {INDIAN_BANKS.slice(0, 10).map((bank) => (
                  <div key={bank.slug} className="flex items-center space-x-2">
                    <Checkbox
                      id={`bank-${bank.slug}`}
                      checked={selectedExploreBanks.includes(bank.slug)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedExploreBanks([...selectedExploreBanks, bank.slug]);
                        } else {
                          setSelectedExploreBanks(selectedExploreBanks.filter((s) => s !== bank.slug));
                        }
                      }}
                      className="border-white/10 bg-white/[0.03] data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600"
                    />
                    <label
                      htmlFor={`bank-${bank.slug}`}
                      className="text-sm text-zinc-400 cursor-pointer hover:text-zinc-200 transition-colors"
                    >
                      {bank.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid gap-6 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredExploreCards.map((card, i) => (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: i * 0.05 }}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#12121A] transition-all hover:border-violet-500/30 hover:shadow-[0_0_30px_rgba(139,92,246,0.1)]"
                >
                  {/* Styled Background Glow */}
                  <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-violet-600/5 blur-3xl group-hover:bg-violet-600/10 transition-colors" />

                  <div className="flex-1 p-6">
                    <div className="mb-6">
                      <CardVisual
                        bankName={card.bankName}
                        cardVariant={card.cardVariant}
                        compact
                        className="shadow-xl"
                      />
                    </div>
                    
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold tracking-tight text-white transition-colors group-hover:text-violet-300">
                          {card.cardVariant}
                        </h3>
                        <p className="text-xs font-medium text-zinc-500">{card.bankName}</p>
                      </div>
                      <Badge className="bg-violet-500/10 text-violet-400 border-violet-500/20 text-[10px] h-5 pointer-events-none">
                        TOP PICK
                      </Badge>
                    </div>

                    {/* Description */}
                    <p className="mt-4 text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                      {card.description}
                    </p>

                    <div className="mt-6 grid grid-cols-2 border-t border-white/5 pt-4 gap-4">
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Joining Fee</p>
                        <p className="text-sm font-black text-white">
                          {card.joiningFee === 0 ? "FREE" : `₹${card.joiningFee.toLocaleString()}`}
                        </p>
                      </div>
                      <div className="space-y-1 text-right">
                        <p className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Yield %</p>
                        <p className="text-sm font-black text-cyan-400">{card.yieldPercentage}</p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {card.category.map((cat) => (
                        <span key={cat} className="rounded-md bg-white/[0.03] px-2 py-0.5 text-[9px] font-medium text-zinc-400 border border-white/[0.06] transition-colors group-hover:text-zinc-300">
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-0">
                    <Button
                      onClick={() => addFromCatalog(card)}
                      className="w-full h-10 bg-violet-600 text-white hover:bg-violet-500 shadow-lg shadow-violet-900/20 transition-all group-hover:scale-[1.02]"
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add to Vault
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredExploreCards.length === 0 && (
              <div className="col-span-full py-16 text-center">
                <p className="text-zinc-500">No cards matching your filters.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
