import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { anthropic } from "@/lib/anthropic";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;

    const cards = await prisma.creditCard.findMany({
      where: { userId },
      include: { benefits: true, milestones: true },
    });

    if (cards.length === 0) {
      return NextResponse.json({
        success: false,
        error: "No cards found. Add cards first.",
      }, { status: 400 });
    }

    let opportunities: { type: string; message: string; urgency: string; estimatedValue: number; cardId: string | null }[] = [];

    if (anthropic) {
      const prompt = `Analyze these credit cards and generate smart financial opportunities for the user.

Cards: ${JSON.stringify(cards.map(c => ({
  id: c.id,
  bankName: c.bankName,
  cardVariant: c.cardVariant,
  pointsBalance: c.pointsBalance,
  currentMonthSpend: c.currentMonthSpend,
  milestones: c.milestones.map(m => ({
    spendTarget: m.spendTarget,
    currentSpend: m.currentSpend,
    isCompleted: m.isCompleted,
    rewardDescription: m.rewardDescription,
  })),
  benefits: c.benefits.map(b => ({
    category: b.category,
    rate: b.rate,
    rewardType: b.rewardType,
  })),
})))}

Generate 3-5 opportunities. Return ONLY valid JSON array:
[
  {
    "type": "milestone_near|points_expiry|bonus_offer|spend_optimization|new_benefit",
    "message": "Clear, actionable message for the user",
    "urgency": "high|medium|low",
    "estimatedValue": 0,
    "cardId": "card_id_or_null"
  }
]`;

      try {
        const response = await anthropic.messages.create({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        });

        const text = response.content[0].type === "text" ? response.content[0].text : "";
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          opportunities = JSON.parse(jsonMatch[0]);
        }
      } catch (aiError) {
        console.error("AI opportunity generation error:", aiError);
      }
    }

    // Fallback: generate basic opportunities from card data
    if (opportunities.length === 0) {
      for (const card of cards) {
        // Milestone opportunities
        for (const m of card.milestones) {
          if (!m.isCompleted) {
            const remaining = m.spendTarget - m.currentSpend;
            const progress = (m.currentSpend / m.spendTarget) * 100;
            if (progress >= 60) {
              opportunities.push({
                type: "milestone_near",
                message: `You're ${Math.round(progress)}% to your ${card.bankName} milestone! Spend ${remaining.toLocaleString("en-IN")} more to earn: ${m.rewardDescription}`,
                urgency: progress >= 80 ? "high" : "medium",
                estimatedValue: remaining,
                cardId: card.id,
              });
            }
          }
        }

        // Points expiry alert
        if (card.pointsBalance > 1000) {
          opportunities.push({
            type: "points_expiry",
            message: `You have ${card.pointsBalance.toLocaleString()} points on your ${card.bankName} ${card.cardVariant}. Consider redeeming before they expire.`,
            urgency: "medium",
            estimatedValue: card.pointsBalance * 0.25,
            cardId: card.id,
          });
        }
      }
    }

    // Save to DB
    if (opportunities.length > 0) {
      await prisma.opportunity.createMany({
        data: opportunities.map((o) => ({
          userId,
          type: o.type,
          message: o.message,
          urgency: o.urgency,
          estimatedValue: o.estimatedValue,
          cardId: o.cardId,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        })),
      });
    }

    return NextResponse.json({ success: true, data: { generated: opportunities.length } });
  } catch (error) {
    console.error("Generate opportunities error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
