import { NextRequest, NextResponse } from "next/server";
import { verifyEmailOtpSchema } from "@/lib/validations";
import { verifyOtp } from "@/lib/redis";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = verifyEmailOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email, otp } = parsed.data;

    const result = await verifyOtp(`email:${email}`, otp);

    if (!result.valid) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      email,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Verify email OTP error:", error);
    return NextResponse.json(
      { success: false, error: "Verification failed" },
      { status: 500 }
    );
  }
}
