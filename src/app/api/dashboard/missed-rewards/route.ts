import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get recommendations where the user could have earned more
    const recommendations = await prisma.recommendation.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        winnerCard: {
          include: { benefits: true },
        },
      },
    });

    // Simulate missed rewards — for each recommendation, calculate the difference
    // between optimal reward and what they would have gotten with a random card
    const items: { description: string; amount: number; category: string }[] = [];
    let total = 0;

    for (const rec of recommendations) {
      // Find the best benefit rate for this category
      const bestBenefit = rec.winnerCard.benefits.find(
        (b) => b.category.toLowerCase() === rec.category.toLowerCase()
      );
      if (bestBenefit && bestBenefit.rate > 1) {
        // Calculate what they'd miss with a generic 1% card
        const optimalCashback = rec.cashbackValue;
        const genericCashback = rec.amount * 0.01;
        const missed = Math.max(0, optimalCashback - genericCashback);

        if (missed > 0) {
          items.push({
            description: `${rec.purchaseText} — could lose without ${rec.winnerCard.bankName}`,
            amount: Math.round(missed),
            category: rec.category,
          });
          total += missed;
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        total: Math.round(total),
        items: items.slice(0, 10),
      },
    });
  } catch (error) {
    console.error("Missed rewards error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch" }, { status: 500 });
  }
}
