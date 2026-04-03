import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { playerId } = await request.json();

    if (!playerId) {
      return NextResponse.json(
        { success: false, error: "Player ID required" },
        { status: 400 }
      );
    }

    // Register with OneSignal
    const apiKey = process.env.ONESIGNAL_REST_API_KEY;
    const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;

    if (apiKey && appId) {
      await fetch("https://onesignal.com/api/v1/players", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${apiKey}`,
        },
        body: JSON.stringify({
          app_id: appId,
          identifier: playerId,
          external_user_id: session.user.id,
          device_type: 5, // Chrome
        }),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Push subscribe error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
