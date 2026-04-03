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

    const [cardsCount, recsResult, pointsResult, totalRecs] = await Promise.all([
      prisma.creditCard.count({ where: { userId } }),
      prisma.recommendation.aggregate({
        where: { userId },
        _count: true,
        _sum: { cashbackValue: true, pointsEarned: true },
      }),
      prisma.creditCard.aggregate({
        where: { userId },
        _sum: { pointsBalance: true },
      }),
      prisma.recommendation.count({ where: { userId } }),
    ]);

    // Calculate optimization score based on how many recommendations were used
    const totalSavings = recsResult._sum.cashbackValue || 0;
    const totalPoints = (pointsResult._sum.pointsBalance || 0) + (recsResult._sum.pointsEarned || 0);
    const optimizationScore = totalRecs > 0
      ? Math.min(100, Math.round((totalRecs / Math.max(totalRecs, 10)) * 100))
      : 0;

    // Estimate missed rewards — simple heuristic
    const avgSavingsPerRec = totalRecs > 0 ? totalSavings / totalRecs : 0;
    const estimatedMissed = Math.round(avgSavingsPerRec * 3); // Assume 3 untracked transactions

    return NextResponse.json({
      success: true,
      data: {
        totalCards: cardsCount,
        totalRecommendations: recsResult._count,
        totalSavings: totalSavings,
        totalPoints: totalPoints,
        optimizationScore,
        missedRewards: estimatedMissed,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch stats" }, { status: 500 });
  }
}
