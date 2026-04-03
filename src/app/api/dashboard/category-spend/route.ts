import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const CHART_COLORS = [
  "hsl(262, 83%, 58%)", // violet
  "hsl(187, 85%, 53%)", // cyan
  "hsl(142, 71%, 45%)", // emerald
  "hsl(38, 92%, 50%)",  // amber
  "hsl(0, 84%, 60%)",   // red
  "hsl(210, 79%, 46%)", // blue
  "hsl(330, 81%, 60%)", // pink
  "hsl(24, 95%, 53%)",  // orange
];

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const recommendations = await prisma.recommendation.findMany({
      where: { userId: session.user.id },
      select: { category: true, amount: true },
    });

    const categoryMap: Record<string, number> = {};
    recommendations.forEach((r) => {
      const cat = r.category || "Other";
      categoryMap[cat] = (categoryMap[cat] || 0) + r.amount;
    });

    const data = Object.entries(categoryMap)
      .sort(([, a], [, b]) => b - a)
      .map(([category, amount], i) => ({
        category,
        amount: Math.round(amount),
        fill: CHART_COLORS[i % CHART_COLORS.length],
      }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Category spend error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
