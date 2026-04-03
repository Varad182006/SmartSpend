import { NextRequest, NextResponse } from "next/server";
import { verifyPhoneOtpSchema } from "@/lib/validations";
import { verifyOtp } from "@/lib/redis";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = verifyPhoneOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { phone, otp } = parsed.data;

    const result = await verifyOtp(`phone:${phone}`, otp);

    if (!result.valid) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      phone,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Verify SMS OTP error:", error);
    return NextResponse.json(
      { success: false, error: "Verification failed" },
      { status: 500 }
    );
  }
}
