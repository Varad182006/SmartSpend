import type { AIRecommendation } from "@/lib/anthropic";
export type { AIRecommendation };

// ─── API Response Types ───
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ─── Card Types ───
export interface CardWithRelations {
  id: string;
  userId: string;
  bankName: string;
  cardVariant: string;
  last4: string | null;
  annualFee: number;
  billingDay: number;
  pointsBalance: number;
  currentMonthSpend: number;
  createdAt: Date;
  benefits: BenefitData[];
  milestones: MilestoneData[];
}

export interface BenefitData {
  id: string;
  cardId: string;
  category: string;
  rewardType: string;
  rate: number;
  monthlyCapAmount: number | null;
}

export interface MilestoneData {
  id: string;
  cardId: string;
  spendTarget: number;
  rewardDescription: string;
  currentSpend: number;
  isCompleted: boolean;
}

// ─── Recommendation Types ───
export interface RecommendationData {
  id: string;
  userId: string;
  purchaseText: string;
  amount: number;
  category: string;
  winnerCardId: string;
  pointsEarned: number;
  cashbackValue: number;
  reasoning: string;
  createdAt: Date;
  winnerCard?: {
    bankName: string;
    cardVariant: string;
  };
}

export interface StreamingRecommendation {
  status: "loading" | "streaming" | "complete" | "error";
  text: string;
  result: AIRecommendation | null;
  error?: string;
}

// ─── Dashboard Types ───
export interface DashboardStats {
  totalPoints: number;
  totalSavings: number;
  totalRecommendations: number;
  totalCards: number;
  optimizationScore: number;
  missedRewards: number;
}

export interface SavingsTrendItem {
  month: string;
  savings: number;
  withoutSmartSpend: number;
  recommendations: number;
}

export interface CategorySpendItem {
  category: string;
  amount: number;
  rewardRate: number;
  fill: string;
}

export interface CardPerformanceItem {
  cardName: string;
  points: number;
  cashback: number;
  roi: number;
  bestCategory: string;
}

// ─── Opportunity Types ───
export interface OpportunityData {
  id: string;
  userId: string;
  cardId: string | null;
  type: string;
  message: string;
  urgency: string;
  estimatedValue: number | null;
  isDismissed: boolean;
  expiresAt: Date | null;
  createdAt: Date;
}

// ─── Public Stats ───
export interface PublicStats {
  totalUsers: number;
  totalSavings: number;
  totalRecommendations: number;
}

// ─── Pusher Event Types ───
export interface PusherCardEvent {
  type: "card-created" | "card-updated" | "card-deleted";
  card?: CardWithRelations;
  cardId?: string;
}

export interface PusherDashboardEvent {
  type: "stats-updated" | "new-recommendation" | "reward-update";
  data: unknown;
}

// ─── Simulation Result ───
export interface SimulationResult {
  totalSpend: number;
  totalPoints: number;
  totalCashback: number;
  monthlyBreakdown: {
    month: number;
    spend: number;
    points: number;
    cashback: number;
    milestoneReached?: string;
  }[];
  milestonesSummary: {
    target: number;
    reward: string;
    monthReached: number | null;
  }[];
}

// ─── Simulator Types ───
export interface SimulatorCardResult {
  cardId: string;
  bankName: string;
  cardVariant: string;
  pointsEarned: number;
  cashbackValue: number;
  rewardRate: number;
  bestCategory: string;
  milestoneImpact: {
    target: number;
    currentSpend: number;
    afterSpend: number;
    reward: string;
    willComplete: boolean;
  } | null;
}

// ─── AI Insights Types ───
export interface InsightsReport {
  id: string;
  generatedAt: Date;
  weeklyReport: {
    summary: string;
    topCategory: string;
    totalSpend: number;
    totalSavings: number;
    highlights: string[];
  };
  optimizationSuggestions: {
    title: string;
    description: string;
    potentialSavings: number;
    cardName: string;
    category: string;
  }[];
  behaviorAnalysis: {
    topCategories: { category: string; amount: number; percentage: number }[];
    spendingTrend: "increasing" | "decreasing" | "stable";
    averageTransaction: number;
    frequentMerchantTypes: string[];
  };
  missedOpportunities: {
    description: string;
    amount: number;
    betterCard: string;
    category: string;
  }[];
  totalMissedValue: number;
}

// ─── Reports Types ───
export interface MonthlyReport {
  month: string;
  year: number;
  totalSpend: number;
  totalRewards: number;
  totalSavings: number;
  totalRecommendations: number;
  categoryBreakdown: ReportCategoryBreakdown[];
  bestCard: {
    bankName: string;
    cardVariant: string;
    totalCashback: number;
    totalPoints: number;
    timesUsed: number;
  } | null;
  missedRewards: number;
  topRecommendations: RecommendationData[];
}

export interface ReportCategoryBreakdown {
  category: string;
  amount: number;
  rewards: number;
  percentage: number;
  color: string;
}
