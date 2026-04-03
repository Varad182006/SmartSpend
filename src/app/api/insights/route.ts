import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { anthropic } from "@/lib/anthropic";
import type { InsightsReport } from "@/types";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Build insights from existing data
    const recommendations = await prisma.recommendation.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        winnerCard: { include: { benefits: true } },
      },
    });

    const cards = await prisma.creditCard.findMany({
      where: { userId },
      include: { benefits: true },
    });

    if (recommendations.length === 0) {
      return NextResponse.json({
        success: true,
        data: null,
      });
    }

    // Category analysis
    const categoryMap = new Map<string, { amount: number; count: number }>();
    let totalSpend = 0;
    let totalSavings = 0;

    for (const rec of recommendations) {
      totalSpend += rec.amount;
      totalSavings += rec.cashbackValue;
      const existing = categoryMap.get(rec.category) || { amount: 0, count: 0 };
      categoryMap.set(rec.category, {
        amount: existing.amount + rec.amount,
        count: existing.count + 1,
      });
    }

    const topCategories = Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        amount: data.amount,
        percentage: Math.round((data.amount / totalSpend) * 100),
      }))
      .sort((a, b) => b.amount - a.amount);

    // Find missed opportunities
    const missedOpportunities: InsightsReport["missedOpportunities"] = [];
    let totalMissedValue = 0;

    for (const rec of recommendations) {
      // Check if another card would have given better rewards
      for (const card of cards) {
        if (card.id === rec.winnerCardId) continue;
        const benefit = card.benefits.find(
          (b) => b.category.toLowerCase() === rec.category.toLowerCase()
        );
        if (benefit && benefit.rate > 0) {
          const potentialCashback = rec.amount * (benefit.rate / 100);
          if (potentialCashback > rec.cashbackValue * 1.2) { // 20% better
            const missed = potentialCashback - rec.cashbackValue;
            missedOpportunities.push({
              description: `${rec.purchaseText} — ${card.bankName} ${card.cardVariant} offers better rewards`,
              amount: Math.round(missed),
              betterCard: `${card.bankName} ${card.cardVariant}`,
              category: rec.category,
            });
            totalMissedValue += missed;
          }
        }
      }
    }

    // Build optimization suggestions
    const suggestions: InsightsReport["optimizationSuggestions"] = [];
    const categoryBestCards = new Map<string, { cardName: string; rate: number }>();

    for (const card of cards) {
      for (const benefit of card.benefits) {
        const existing = categoryBestCards.get(benefit.category);
        if (!existing || benefit.rate > existing.rate) {
          categoryBestCards.set(benefit.category, {
            cardName: `${card.bankName} ${card.cardVariant}`,
            rate: benefit.rate,
          });
        }
      }
    }

    for (const [category, data] of categoryBestCards) {
      const catSpend = categoryMap.get(category);
      if (catSpend && catSpend.amount > 0) {
        suggestions.push({
          title: `Use best card for ${category}`,
          description: `${data.cardName} gives ${data.rate}% on ${category}. You spent ${Math.round(catSpend.amount)} in this category.`,
          potentialSavings: Math.round(catSpend.amount * (data.rate / 100)),
          cardName: data.cardName,
          category,
        });
      }
    }

    const report: InsightsReport = {
      id: `insight-${Date.now()}`,
      generatedAt: new Date(),
      weeklyReport: {
        summary: `You made ${recommendations.length} smart purchases totaling ${Math.round(totalSpend)}. SmartSpend saved you ${Math.round(totalSavings)} in rewards.`,
        topCategory: topCategories[0]?.category || "General",
        totalSpend: Math.round(totalSpend),
        totalSavings: Math.round(totalSavings),
        highlights: [
          `Top category: ${topCategories[0]?.category || "N/A"} (${topCategories[0]?.percentage || 0}% of spend)`,
          `Total rewards earned: ₹${Math.round(totalSavings)}`,
          `Average transaction: ₹${Math.round(totalSpend / recommendations.length)}`,
        ],
      },
      optimizationSuggestions: suggestions.slice(0, 5),
      behaviorAnalysis: {
        topCategories: topCategories.slice(0, 5),
        spendingTrend: "stable",
        averageTransaction: Math.round(totalSpend / recommendations.length),
        frequentMerchantTypes: topCategories.slice(0, 3).map((c) => c.category),
      },
      missedOpportunities: missedOpportunities.slice(0, 5),
      totalMissedValue: Math.round(totalMissedValue),
    };

    return NextResponse.json({ success: true, data: report });
  } catch (error) {
    console.error("Insights error:", error);
    return NextResponse.json({ success: false, error: "Failed to generate insights" }, { status: 500 });
  }
}

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const recommendations = await prisma.recommendation.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { winnerCard: true },
    });

    const cards = await prisma.creditCard.findMany({
      where: { userId },
      include: { benefits: true, milestones: true },
    });

    if (!anthropic || recommendations.length === 0) {
      // Fall back to GET behavior
      const getResponse = await GET();
      return getResponse;
    }

    const prompt = `Analyze this user's credit card spending data and provide financial insights in JSON format.

## Spending Data
${JSON.stringify(recommendations.map(r => ({
  purchase: r.purchaseText,
  amount: r.amount,
  category: r.category,
  cardUsed: `${r.winnerCard.bankName} ${r.winnerCard.cardVariant}`,
  cashback: r.cashbackValue,
  points: r.pointsEarned,
})), null, 2)}

## User's Cards
${JSON.stringify(cards.map(c => ({
  name: `${c.bankName} ${c.cardVariant}`,
  benefits: c.benefits.map(b => `${b.category}: ${b.rate}% ${b.rewardType}`),
  monthlySpend: c.currentMonthSpend,
  points: c.pointsBalance,
})), null, 2)}

Return ONLY valid JSON with this structure:
{
  "summary": "One line summary of spending behavior",
  "highlights": ["highlight 1", "highlight 2", "highlight 3"],
  "suggestions": [
    {"title": "...", "description": "...", "potentialSavings": 0, "cardName": "...", "category": "..."}
  ],
  "spendingTrend": "increasing|decreasing|stable"
}`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    // Parse AI response and merge with data
    const textContent = message.content.find(c => c.type === "text");
    if (textContent && textContent.type === "text") {
      try {
        const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const aiData = JSON.parse(jsonMatch[0]);

          // Re-run GET to get base data and enhance with AI
          const baseResponse = await GET();
          const baseData = await baseResponse.json();

          if (baseData.success && baseData.data) {
            baseData.data.weeklyReport.summary = aiData.summary || baseData.data.weeklyReport.summary;
            baseData.data.weeklyReport.highlights = aiData.highlights || baseData.data.weeklyReport.highlights;
            baseData.data.behaviorAnalysis.spendingTrend = aiData.spendingTrend || "stable";

            if (aiData.suggestions) {
              baseData.data.optimizationSuggestions = aiData.suggestions.slice(0, 5);
            }
          }

          return NextResponse.json(baseData);
        }
      } catch {
        // Fall through to GET response
      }
    }

    const fallback = await GET();
    return fallback;
  } catch (error) {
    console.error("Insights generation error:", error);
    return NextResponse.json({ success: false, error: "Failed to generate insights" }, { status: 500 });
  }
}
