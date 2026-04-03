import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateCardSchema } from "@/lib/validations";
import { triggerEvent } from "@/lib/pusher";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const card = await prisma.creditCard.findFirst({
      where: { id, userId: session.user.id },
      include: { benefits: true, milestones: true, recommendations: { take: 10, orderBy: { createdAt: "desc" } } },
    });

    if (!card) {
      return NextResponse.json({ success: false, error: "Card not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: card });
  } catch (error) {
    console.error("Get card error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch card" }, { status: 500 });
  }
}

export async function PUT(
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
    const parsed = updateCardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    // Verify ownership
    const existing = await prisma.creditCard.findFirst({
      where: { id, userId: session.user.id },
    });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Card not found" }, { status: 404 });
    }

    const { benefits, milestones, ...cardData } = parsed.data;

    // Update card
    const card = await prisma.$transaction(async (tx) => {
      if (benefits) {
        await tx.benefit.deleteMany({ where: { cardId: id } });
        await tx.benefit.createMany({
          data: benefits.map((b) => ({ ...b, cardId: id })),
        });
      }
      if (milestones) {
        await tx.milestone.deleteMany({ where: { cardId: id } });
        await tx.milestone.createMany({
          data: milestones.map((m) => ({ ...m, cardId: id })),
        });
      }
      return tx.creditCard.update({
        where: { id },
        data: cardData,
        include: { benefits: true, milestones: true },
      });
    });

    await triggerEvent(`vault-${session.user.id}`, "card-event", {
      type: "card-updated",
      card,
    });

    return NextResponse.json({ success: true, data: card });
  } catch (error) {
    console.error("Update card error:", error);
    return NextResponse.json({ success: false, error: "Failed to update card" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.creditCard.findFirst({
      where: { id, userId: session.user.id },
    });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Card not found" }, { status: 404 });
    }

    await prisma.creditCard.delete({ where: { id } });

    await triggerEvent(`vault-${session.user.id}`, "card-event", {
      type: "card-deleted",
      cardId: id,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete card error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete card" }, { status: 500 });
  }
}
