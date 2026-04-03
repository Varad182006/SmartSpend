import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCardSchema } from "@/lib/validations";
import { triggerEvent } from "@/lib/pusher";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const cards = await prisma.creditCard.findMany({
      where: { userId: session.user.id },
      include: { benefits: true, milestones: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: cards });
  } catch (error) {
    console.error("Get cards error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch cards" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createCardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { benefits, milestones, ...cardData } = parsed.data;

    const card = await prisma.creditCard.create({
      data: {
        ...cardData,
        userId: session.user.id,
        benefits: {
          create: benefits,
        },
        milestones: {
          create: milestones,
        },
      },
      include: { benefits: true, milestones: true },
    });

    // Real-time notification
    await triggerEvent(`vault-${session.user.id}`, "card-event", {
      type: "card-created",
      card,
    });

    return NextResponse.json({ success: true, data: card }, { status: 201 });
  } catch (error) {
    console.error("Create card error:", error);
    return NextResponse.json({ success: false, error: "Failed to create card" }, { status: 500 });
  }
}
