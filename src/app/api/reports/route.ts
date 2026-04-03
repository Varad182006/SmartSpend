import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { MonthlyReport, ReportCategoryBreakdown } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  Grocery: "hsl(142, 76%, 36%)",
  Dining: "hsl(262, 83%, 58%)",
  Fuel: "hsl(38, 92%, 50%)",
  Travel: "hsl(180, 80%, 45%)",
  "Online Shopping": "hsl(200, 80%, 50%)",
  Electronics: "hsl(300, 60%, 50%)",
  Utilities: "hsl(0, 84%, 60%)",
  Entertainment: "hsl(330, 80%, 50%)",
  Healthcare: "hsl(160, 60%, 40%)",
  Education: "hsl(220, 70%, 50%)",
  Other: "hsl(0, 0%, 50%)",
};

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const url = new URL(request.url);
    const monthParam = url.searchParams.get("month") || new Date().toISOString().slice(0, 7);

    // Parse month param (format: YYYY-MM)
    const [yearStr, monthStr] = monthParam.split("-");
    const year = parseInt(yearStr);
    const month = parseInt(monthStr);

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const recommendations = await prisma.recommendation.findMany({
      where: {
        userId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { createdAt: "desc" },
      include: {
        winnerCard: true,
      },
    });

    // Aggregate stats
    let totalSpend = 0;
    let totalRewards = 0;
    const categoryMap = new Map<string, { amount: number; rewards: number }>();
    const cardMap = new Map<string, { bankName: string; cardVariant: string; cashback: number; points: number; count: number }>();

    for (const rec of recommendations) {
      totalSpend += rec.amount;
      totalRewards += rec.cashbackValue;

      // Category
      const catData = categoryMap.get(rec.category) || { amount: 0, rewards: 0 };
      categoryMap.set(rec.category, {
        amount: catData.amount + rec.amount,
        rewards: catData.rewards + rec.cashbackValue,
      });

      // Card performance
      const cardKey = rec.winnerCardId;
      const cardData = cardMap.get(cardKey) || {
        bankName: rec.winnerCard.bankName,
        cardVariant: rec.winnerCard.cardVariant,
        cashback: 0,
        points: 0,
        count: 0,
      };
      cardMap.set(cardKey, {
        ...cardData,
        cashback: cardData.cashback + rec.cashbackValue,
        points: cardData.points + rec.pointsEarned,
        count: cardData.count + 1,
      });
    }

    // Category breakdown
    const categoryBreakdown: ReportCategoryBreakdown[] = Array.from(categoryMap.entries())
      .map(([cat, data]) => ({
        category: cat,
        amount: Math.round(data.amount),
        rewards: Math.round(data.rewards),
        percentage: totalSpend > 0 ? Math.round((data.amount / totalSpend) * 100) : 0,
        color: CATEGORY_COLORS[cat] || CATEGORY_COLORS.Other,
      }))
      .sort((a, b) => b.amount - a.amount);

    // Best card
    let bestCard: MonthlyReport["bestCard"] = null;
    let maxCashback = 0;
    for (const [, data] of cardMap.entries()) {
      if (data.cashback > maxCashback) {
        maxCashback = data.cashback;
        bestCard = {
          bankName: data.bankName,
          cardVariant: data.cardVariant,
          totalCashback: Math.round(data.cashback),
          totalPoints: Math.round(data.points),
          timesUsed: data.count,
        };
      }
    }

    // Estimate missed rewards
    const avgSavingsRate = totalSpend > 0 ? (totalRewards / totalSpend) : 0;
    const potentialSavings = totalSpend * 0.05; // Assuming 5% possible
    const missedRewards = Math.round(Math.max(0, potentialSavings - totalRewards));

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const report: MonthlyReport = {
      month: monthNames[month - 1],
      year,
      totalSpend: Math.round(totalSpend),
      totalRewards: Math.round(totalRewards),
      totalSavings: Math.round(totalRewards),
      totalRecommendations: recommendations.length,
      categoryBreakdown,
      bestCard,
      missedRewards,
      topRecommendations: recommendations.slice(0, 5).map((r) => ({
        id: r.id,
        userId: r.userId,
        purchaseText: r.purchaseText,
        amount: r.amount,
        category: r.category,
        winnerCardId: r.winnerCardId,
        pointsEarned: r.pointsEarned,
        cashbackValue: r.cashbackValue,
        reasoning: r.reasoning,
        createdAt: r.createdAt,
        winnerCard: {
          bankName: r.winnerCard.bankName,
          cardVariant: r.winnerCard.cardVariant,
        },
      })),
    };

    return NextResponse.json({ success: true, data: report });
  } catch (error) {
    console.error("Reports error:", error);
    return NextResponse.json({ success: false, error: "Failed to generate report" }, { status: 500 });
  }
}
