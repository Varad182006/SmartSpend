import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await prisma.opportunity.updateMany({
      where: {
        id,
        userId: session.user.id,
      },
      data: { isDismissed: true },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Dismiss error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
