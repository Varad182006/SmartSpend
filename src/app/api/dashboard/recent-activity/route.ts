import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const activities = await prisma.recommendation.findMany({
      where: { userId: session.user.id },
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        winnerCard: {
          select: { bankName: true, cardVariant: true },
        },
      },
    });

    return NextResponse.json({ success: true, data: activities });
  } catch (error) {
    console.error("Recent activity error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
