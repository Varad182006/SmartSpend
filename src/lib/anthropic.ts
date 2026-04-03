import Anthropic from "@anthropic-ai/sdk";

function createAnthropicClient() {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  return new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
}

export const anthropic = createAnthropicClient();

export interface CardForAI {
  id: string;
  bankName: string;
  cardVariant: string;
  pointsBalance: number;
  currentMonthSpend: number;
  benefits: {
    category: string;
    rewardType: string;
    rate: number;
    monthlyCapAmount: number | null;
  }[];
  milestones: {
    spendTarget: number;
    rewardDescription: string;
    currentSpend: number;
    isCompleted: boolean;
  }[];
}

export interface AIRecommendation {
  winner: {
    cardId: string;
    bankName: string;
    cardVariant: string;
    pointsEarned: number;
    cashbackValue: number;
    rewardRate: number;
    reasoning: string;
  };
  alternatives: {
    cardId: string;
    bankName: string;
    cardVariant: string;
    pointsEarned: number;
    cashbackValue: number;
    rewardRate: number;
    reasoning: string;
  }[];
  category: string;
  futureValue: {
    monthly: number;
    yearly: number;
    description: string;
  };
  milestoneAlert: {
    hasAlert: boolean;
    cardId?: string;
    message?: string;
    progress?: number;
    target?: number;
  };
}

export function buildRecommendationPrompt(
  purchaseText: string,
  amount: number,
  category: string | undefined,
  cards: CardForAI[]
): string {
  return `You are a financial advisor AI specializing in Indian credit cards. Analyze the following purchase and recommend the BEST credit card to use.

## Purchase Details
- Description: ${purchaseText}
- Amount: ₹${amount.toLocaleString("en-IN")}
${category ? `- Category: ${category}` : "- Category: Auto-detect from description"}

## User's Credit Cards
${JSON.stringify(cards, null, 2)}

## Task
1. Identify the purchase category if not provided
2. Compare ALL cards considering:
   - Reward rate for this specific category
   - Monthly cap limits (don't recommend if cap is reached)
   - Current month spend vs milestone targets
   - Point value (1 point ≈ ₹0.25-₹1.00 depending on bank)
3. Calculate exact points and cashback for each card
4. Check if any card is close to a milestone target

## Response Format
Return ONLY valid JSON (no markdown, no code blocks) in this exact structure:
{
  "winner": {
    "cardId": "card_id",
    "bankName": "Bank Name",
    "cardVariant": "Card Variant",
    "pointsEarned": 0,
    "cashbackValue": 0.00,
    "rewardRate": 0.00,
    "reasoning": "Detailed explanation"
  },
  "alternatives": [
    {
      "cardId": "card_id",
      "bankName": "Bank Name",
      "cardVariant": "Card Variant",
      "pointsEarned": 0,
      "cashbackValue": 0.00,
      "rewardRate": 0.00,
      "reasoning": "Why this is a good alternative"
    }
  ],
  "category": "detected_category",
  "futureValue": {
    "monthly": 0.00,
    "yearly": 0.00,
    "description": "If you spend ₹X/month in this category..."
  },
  "milestoneAlert": {
    "hasAlert": false,
    "cardId": null,
    "message": null,
    "progress": null,
    "target": null
  }
}`;
}
