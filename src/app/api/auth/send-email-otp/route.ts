import { NextRequest, NextResponse } from "next/server";
import { emailOtpSchema } from "@/lib/validations";
import { storeOtp, createOtpRateLimit } from "@/lib/redis";
import { resend } from "@/lib/resend";

import nodemailer from "nodemailer";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = emailOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email } = parsed.data;

    // Rate limit
    const rateLimit = createOtpRateLimit();
    if (rateLimit) {
      const ip = request.headers.get("x-forwarded-for") || "anonymous";
      const { success } = await rateLimit.limit(`email:${ip}`);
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
    await storeOtp(`email:${email}`, otp);

    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #7C3AED;">SmartSpend</h2>
        <p>Your one-time password is:</p>
        <div style="background: #F3F4F6; padding: 16px; border-radius: 8px; text-align: center; font-size: 32px; letter-spacing: 8px; font-weight: bold; color: #1F2937;">
          ${otp}
        </div>
        <p style="color: #6B7280; font-size: 14px; margin-top: 16px;">
          This OTP is valid for 5 minutes. Do not share it with anyone.
        </p>
      </div>
    `;

    // 1. Send via Resend (Primary)
    if (process.env.RESEND_API_KEY && resend) {
      try {
        const response = await resend.emails.send({
          from: "onboarding@resend.dev",
          to: email,
          subject: "Your SmartSpend Login OTP",
          html: emailHtml,
        });
        if (response.error) {
          console.error("Resend API failed:", response.error);
          throw new Error(response.error.message);
        }
      } catch (err) {
        console.error("Resend send failed:", err);
        // Fallback or throw
        throw err;
      }
      return NextResponse.json({ success: true, message: "OTP sent successfully" });
    } 
    // 2. Send via SMTP / Nodemailer (Fallback)
    else if (process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: parseInt(process.env.SMTP_PORT || "587"),
        secure: process.env.SMTP_PORT === "465",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });

      await transporter.sendMail({
        from: '"SmartSpend" <' + process.env.SMTP_USER + '>',
        to: email,
        subject: "Your SmartSpend Login OTP",
        html: emailHtml,
      });
      return NextResponse.json({ success: true, message: "OTP sent successfully" });
    } 
    // 3. Dev Simulation (No keys provided)
    else {
      console.log(`[DEV] Email OTP for ${email}: ${otp}`);
      if (process.env.NODE_ENV === "development") {
        return NextResponse.json({ 
          success: true, 
          message: "OTP sent (Simulated)", 
          devOtp: otp 
        });
      }
      return NextResponse.json({ success: true, message: "OTP sent successfully" });
    }
  } catch (error: any) {
    console.error("Send email OTP error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to send OTP" },
      { status: 500 }
    );
  }
}
