import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { anthropic, buildRecommendationPrompt, type CardForAI } from "@/lib/anthropic";
import { recommendSchema } from "@/lib/validations";
import { triggerEvent } from "@/lib/pusher";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ success: false, error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    const userId = session.user.id;

    const body = await request.json();
    const parsed = recommendSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ success: false, error: parsed.error.issues[0].message }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const { purchaseText, amount, category } = parsed.data;

    // Fetch user's cards
    const cards = await prisma.creditCard.findMany({
      where: { userId: userId },
      include: { benefits: true, milestones: true },
    });

    if (cards.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: "No cards found. Please add cards first." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const cardsForAI: CardForAI[] = cards.map((c) => ({
      id: c.id,
      bankName: c.bankName,
      cardVariant: c.cardVariant,
      pointsBalance: c.pointsBalance,
      currentMonthSpend: c.currentMonthSpend,
      benefits: c.benefits.map((b) => ({
        category: b.category,
        rewardType: b.rewardType,
        rate: b.rate,
        monthlyCapAmount: b.monthlyCapAmount,
      })),
      milestones: c.milestones.map((m) => ({
        spendTarget: m.spendTarget,
        rewardDescription: m.rewardDescription,
        currentSpend: m.currentSpend,
        isCompleted: m.isCompleted,
      })),
    }));

    const prompt = buildRecommendationPrompt(purchaseText, amount, category, cardsForAI);

    if (!anthropic) {
      // Fallback: generate a deterministic recommendation without AI
      const bestCard = cards[0];
      const bestBenefit = bestCard.benefits[0];
      const fallbackJson = JSON.stringify({
        winner: {
          cardId: bestCard.id,
          bankName: bestCard.bankName,
          cardVariant: bestCard.cardVariant,
          pointsEarned: Math.round(amount * (bestBenefit?.rate || 1) / 100),
          cashbackValue: Math.round(amount * (bestBenefit?.rate || 1) / 100 * 0.25),
          rewardRate: bestBenefit?.rate || 1,
          reasoning: "AI service not configured. This is a basic recommendation based on your first card's default reward rate.",
        },
        alternatives: cards.slice(1, 3).map((c) => ({
          cardId: c.id,
          bankName: c.bankName,
          cardVariant: c.cardVariant,
          pointsEarned: Math.round(amount * (c.benefits[0]?.rate || 1) / 100),
          cashbackValue: Math.round(amount * (c.benefits[0]?.rate || 1) / 100 * 0.25),
          rewardRate: c.benefits[0]?.rate || 1,
          reasoning: "Alternative option based on default reward rate.",
        })),
        category: category || "General",
        futureValue: {
          monthly: Math.round(amount * (bestBenefit?.rate || 1) / 100 * 0.25),
          yearly: Math.round(amount * 12 * (bestBenefit?.rate || 1) / 100 * 0.25),
          description: `If you spend ₹${amount.toLocaleString()}/month in this category, you could earn approximately ₹${Math.round(amount * 12 * (bestBenefit?.rate || 1) / 100 * 0.25).toLocaleString()} per year.`,
        },
        milestoneAlert: { hasAlert: false },
      });

      // Save recommendation
      try {
        await prisma.recommendation.create({
          data: {
            userId: userId,
            purchaseText,
            amount,
            category: category || "General",
            winnerCardId: bestCard.id,
            pointsEarned: Math.round(amount * (bestBenefit?.rate || 1) / 100),
            cashbackValue: Math.round(amount * (bestBenefit?.rate || 1) / 100 * 0.25),
            reasoning: "Basic recommendation (AI not configured)",
          },
        });
      } catch {
        // silently continue
      }

      return new Response(fallbackJson, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    // Stream from Claude
    const stream = await anthropic.messages.stream({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    });

    const encoder = new TextEncoder();
    let fullResponse = "";

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === "content_block_delta" && "delta" in event && "text" in event.delta) {
              const text = event.delta.text;
              fullResponse += text;
              controller.enqueue(encoder.encode(text));
            }
          }

          // Save recommendation to DB after streaming completes
          try {
            const jsonMatch = fullResponse.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const result = JSON.parse(jsonMatch[0]);
              await prisma.recommendation.create({
                data: {
                  userId: userId,
                  purchaseText,
                  amount,
                  category: result.category || category || "General",
                  winnerCardId: result.winner?.cardId || cards[0].id,
                  pointsEarned: result.winner?.pointsEarned || 0,
                  cashbackValue: result.winner?.cashbackValue || 0,
                  reasoning: result.winner?.reasoning || "",
                },
              });

              // Pusher notification
              await triggerEvent(`dashboard-${userId}`, "new-recommendation", {
                type: "new-recommendation",
                data: { purchaseText, amount },
              });
            }
          } catch (saveError) {
            console.error("Save recommendation error:", saveError);
          }

          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Recommend error:", error);
    return new Response(
      JSON.stringify({ success: false, error: "Recommendation failed" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
