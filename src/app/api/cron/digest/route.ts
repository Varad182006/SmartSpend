import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const users = await prisma.user.findMany({
      where: { email: { not: null } },
      select: {
        id: true,
        email: true,
        name: true,
        preferences: true,
      },
    });

    let sent = 0;

    for (const user of users) {
      if (!user.email) continue;
      const prefs = typeof user.preferences === "object" && user.preferences !== null
        ? (user.preferences as Record<string, unknown>)
        : {};
      if (prefs.emailNotifications === false) continue;

      // Gather weekly stats
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const [recs, opportunities] = await Promise.all([
        prisma.recommendation.findMany({
          where: { userId: user.id, createdAt: { gte: weekAgo } },
          select: { cashbackValue: true, pointsEarned: true },
        }),
        prisma.opportunity.count({
          where: { userId: user.id, isDismissed: false },
        }),
      ]);

      const totalCashback = recs.reduce((s: number, r: { cashbackValue: number }) => s + r.cashbackValue, 0);
      const totalPoints = recs.reduce((s: number, r: { pointsEarned: number }) => s + r.pointsEarned, 0);

      if (resend) {
        try {
          await resend.emails.send({
            from: "SmartSpend <noreply@smartspend.app>",
            to: user.email,
            subject: `Your SmartSpend Weekly Digest`,
            html: `
              <div style="font-family: -apple-system, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; background: #0A0A0F; color: #fff; border-radius: 16px;">
                <h2 style="color: #A78BFA; margin-bottom: 20px;">📊 Your Weekly Digest</h2>
                <p style="color: #a1a1aa;">Hey ${user.name || "there"}, here's what happened this week:</p>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 20px 0;">
                  <div style="background: rgba(139,92,246,0.1); padding: 16px; border-radius: 12px; text-align: center;">
                    <p style="color: #a78bfa; font-size: 12px; margin: 0;">Recommendations</p>
                    <p style="font-size: 24px; font-weight: bold; margin: 4px 0; color: #fff;">${recs.length}</p>
                  </div>
                  <div style="background: rgba(16,185,129,0.1); padding: 16px; border-radius: 12px; text-align: center;">
                    <p style="color: #34d399; font-size: 12px; margin: 0;">Cashback Earned</p>
                    <p style="font-size: 24px; font-weight: bold; margin: 4px 0; color: #fff;">₹${Math.round(totalCashback).toLocaleString()}</p>
                  </div>
                </div>
                ${opportunities > 0 ? `<p style="color: #fbbf24; font-size: 14px;">⚡ You have ${opportunities} pending opportunities!</p>` : ""}
                <a href="https://smartspend.app/dashboard" style="display: block; background: linear-gradient(135deg, #7c3aed, #6d28d9); color: #fff; padding: 12px; border-radius: 8px; text-decoration: none; text-align: center; margin-top: 20px; font-weight: 600;">
                  View Dashboard →
                </a>
                <p style="color: #52525b; font-size: 11px; margin-top: 24px; text-align: center;">
                  SmartSpend · AI Credit Card Optimizer
                </p>
              </div>
            `,
          });
          sent++;
        } catch (emailError) {
          console.error(`Failed to send digest to ${user.email}:`, emailError);
        }
      }
    }

    return NextResponse.json({ success: true, sent });
  } catch (error) {
    console.error("Cron digest error:", error);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
