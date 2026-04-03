import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { preferencesSchema } from "@/lib/validations";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { preferences: true },
    });

    const defaults = {
      emailNotifications: true,
      pushNotifications: true,
      smsNotifications: false,
      recommendationMode: "detailed",
      currency: "INR",
      darkMode: true,
    };

    return NextResponse.json({
      success: true,
      data: { ...defaults, ...(typeof user?.preferences === "object" ? user?.preferences : {}) },
    });
  } catch (error) {
    console.error("Get preferences error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = preferencesSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { preferences: JSON.parse(JSON.stringify(parsed.data)) },
    });

    return NextResponse.json({ success: true, data: parsed.data });
  } catch (error) {
    console.error("Update preferences error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
