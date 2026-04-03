import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const cards = await prisma.creditCard.findMany({
      where: { userId: session.user.id },
      include: {
        recommendations: {
          select: { pointsEarned: true, cashbackValue: true },
        },
      },
    });

    const data = cards.map((card) => ({
      cardName: `${card.bankName} ${card.cardVariant}`,
      points: card.recommendations.reduce((sum, r) => sum + r.pointsEarned, 0) + card.pointsBalance,
      cashback: Math.round(card.recommendations.reduce((sum, r) => sum + r.cashbackValue, 0)),
    }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Card performance error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
