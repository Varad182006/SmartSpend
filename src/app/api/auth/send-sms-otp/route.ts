import { NextRequest, NextResponse } from "next/server";
import { phoneOtpSchema } from "@/lib/validations";
import { storeOtp, createOtpRateLimit } from "@/lib/redis";

async function sendViaMSG91(phone: string, otp: string): Promise<boolean> {
  if (!process.env.MSG91_AUTH_KEY) return false;
  try {
    const params = new URLSearchParams({
      template_id: process.env.MSG91_TEMPLATE_ID || "",
      mobile: `91${phone}`,
      otp: otp,
    });
    const response = await fetch(`https://control.msg91.com/api/v5/otp?${params.toString()}`, {
      method: "GET",
      headers: {
        authkey: process.env.MSG91_AUTH_KEY,
      },
    });
    const data = await response.json();
    if (data.type === "success") {
      return true;
    }
    console.error("MSG91 Error Response:", data);
    return false;
  } catch (error) {
    console.error("MSG91 Fetch Error:", error);
    return false;
  }
}

async function sendViaFast2SMS(phone: string, otp: string): Promise<boolean> {
  if (!process.env.FAST2SMS_API_KEY) return false;
  try {
    const response = await fetch(
      `https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&variables_values=${otp}&route=otp&numbers=${phone}`,
      { method: "GET" }
    );
    return response.ok;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = phoneOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { phone } = parsed.data;

    // Rate limit
    const rateLimit = createOtpRateLimit();
    if (rateLimit) {
      const ip = request.headers.get("x-forwarded-for") || "anonymous";
      const { success } = await rateLimit.limit(`sms:${ip}`);
      if (!success) {
        return NextResponse.json(
          { success: false, error: "Too many requests. Please wait 60 seconds." },
          { status: 429 }
        );
      }
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in Redis
    await storeOtp(`phone:${phone}`, otp);

    // Send via MSG91 (primary) or Fast2SMS (fallback)
    const sent = (await sendViaMSG91(phone, otp)) || (await sendViaFast2SMS(phone, otp));

    if (!sent) {
      console.log(`[DEV] SMS OTP for ${phone}: ${otp}`);
      if (process.env.NODE_ENV === "development") {
        return NextResponse.json({ 
          success: true, 
          message: "OTP sent (Simulated)", 
          devOtp: otp 
        });
      }
    }

    return NextResponse.json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    console.error("Send SMS OTP error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send OTP" },
      { status: 500 }
    );
  }
}
