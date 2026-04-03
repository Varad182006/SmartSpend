import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { simulateSchema } from "@/lib/validations";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = simulateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const card = await prisma.creditCard.findFirst({
      where: { id, userId: session.user.id },
      include: { benefits: true, milestones: true },
    });
    if (!card) {
      return NextResponse.json({ success: false, error: "Card not found" }, { status: 404 });
    }

    const { monthlySpend, months, category } = parsed.data;

    // Find applicable benefit
    const benefit = category
      ? card.benefits.find((b) => b.category.toLowerCase() === category.toLowerCase())
      : card.benefits[0];

    const rate = benefit?.rate || 1;
    const rewardType = benefit?.rewardType || "Points";
    const cap = benefit?.monthlyCapAmount;

    const monthlyBreakdown = [];
    let totalPoints = 0;
    let totalCashback = 0;
    let cumulativeSpend = card.currentMonthSpend;

    for (let m = 1; m <= months; m++) {
      const rawReward = monthlySpend * (rate / 100);
      const cappedReward = cap ? Math.min(rawReward, cap) : rawReward;
      const points = rewardType === "Points" ? cappedReward : 0;
      const cashback = rewardType === "Cashback" ? cappedReward : cappedReward * 0.25;

      totalPoints += points;
      totalCashback += cashback;
      cumulativeSpend += monthlySpend;

      const milestoneReached = card.milestones.find(
        (ms) => !ms.isCompleted && cumulativeSpend >= ms.spendTarget && cumulativeSpend - monthlySpend < ms.spendTarget
      );

      monthlyBreakdown.push({
        month: m,
        spend: monthlySpend,
        points: Math.round(points),
        cashback: Math.round(cashback),
        milestoneReached: milestoneReached?.rewardDescription,
      });
    }

    const milestonesSummary = card.milestones.map((ms) => {
      const remaining = ms.spendTarget - card.currentMonthSpend;
      const monthReached = remaining > 0 ? Math.ceil(remaining / monthlySpend) : 0;
      return {
        target: ms.spendTarget,
        reward: ms.rewardDescription,
        monthReached: monthReached <= months ? monthReached : null,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        totalSpend: monthlySpend * months,
        totalPoints: Math.round(totalPoints),
        totalCashback: Math.round(totalCashback),
        monthlyBreakdown,
        milestonesSummary,
      },
    });
  } catch (error) {
    console.error("Simulate error:", error);
    return NextResponse.json({ success: false, error: "Simulation failed" }, { status: 500 });
  }
}
