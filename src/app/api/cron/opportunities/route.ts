import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { anthropic } from "@/lib/anthropic";

export async function GET(request: Request) {
  // Verify cron secret (Vercel adds this header)
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const users = await prisma.user.findMany({
      select: { id: true },
    });

    let generated = 0;

    for (const user of users) {
      const cards = await prisma.creditCard.findMany({
        where: { userId: user.id },
        include: { benefits: true, milestones: true },
      });

      if (cards.length === 0) continue;

      const opportunities: {
        userId: string;
        type: string;
        message: string;
        urgency: string;
        estimatedValue: number;
        cardId: string | null;
        expiresAt: Date;
      }[] = [];

      // Check milestones
      for (const card of cards) {
        for (const m of card.milestones) {
          if (!m.isCompleted) {
            const progress = (m.currentSpend / m.spendTarget) * 100;
            if (progress >= 60) {
              opportunities.push({
                userId: user.id,
                type: "milestone_near",
                message: `${Math.round(progress)}% to ${card.bankName} milestone (${m.rewardDescription}). ${(m.spendTarget - m.currentSpend).toLocaleString("en-IN")} left!`,
                urgency: progress >= 80 ? "high" : "medium",
                estimatedValue: m.spendTarget - m.currentSpend,
                cardId: card.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
              });
            }
          }
        }

        if (card.pointsBalance > 500) {
          opportunities.push({
            userId: user.id,
            type: "points_expiry",
            message: `${card.pointsBalance.toLocaleString()} points on ${card.bankName} ${card.cardVariant}. Redeem before they expire!`,
            urgency: "medium",
            estimatedValue: card.pointsBalance * 0.25,
            cardId: card.id,
            expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          });
        }
      }

      if (opportunities.length > 0) {
        await prisma.opportunity.createMany({ data: opportunities });
        generated += opportunities.length;
      }
    }

    return NextResponse.json({ success: true, generated });
  } catch (error) {
    console.error("Cron opportunities error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
