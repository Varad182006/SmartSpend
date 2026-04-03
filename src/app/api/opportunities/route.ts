import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const opportunities = await prisma.opportunity.findMany({
      where: {
        userId: session.user.id,
        isDismissed: false,
      },
      orderBy: [
        { urgency: "asc" }, // high first
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json({ success: true, data: opportunities });
  } catch (error) {
    console.error("Opportunities error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
