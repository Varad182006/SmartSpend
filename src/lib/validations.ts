import { z } from "zod";

// ─── Auth Schemas ───
export const emailOtpSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const verifyEmailOtpSchema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export const phoneOtpSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian phone number"),
});

export const verifyPhoneOtpSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian phone number"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

// ─── Card Schemas ───
export const benefitSchema = z.object({
  category: z.string().min(1, "Category is required"),
  rewardType: z.string().min(1, "Reward type is required"),
  rate: z.number().min(0, "Rate must be non-negative"),
  monthlyCapAmount: z.number().nullable().optional(),
});

export const milestoneSchema = z.object({
  spendTarget: z.number().positive("Spend target must be positive"),
  rewardDescription: z.string().min(1, "Reward description is required"),
  currentSpend: z.number().min(0).default(0),
});

export const createCardSchema = z.object({
  bankName: z.string().min(1, "Bank name is required"),
  cardVariant: z.string().min(1, "Card variant is required"),
  last4: z.string().length(4, "Must be last 4 digits").optional().nullable(),
  annualFee: z.number().min(0).default(0),
  billingDay: z.number().min(1).max(31).default(1),
  pointsBalance: z.number().min(0).default(0),
  currentMonthSpend: z.number().min(0).default(0),
  benefits: z.array(benefitSchema).default([]),
  milestones: z.array(milestoneSchema).default([]),
});

export const updateCardSchema = createCardSchema.partial();

// ─── Recommendation Schema ───
export const recommendSchema = z.object({
  purchaseText: z.string().min(1, "Purchase description is required"),
  amount: z.number().positive("Amount must be positive"),
  category: z.string().optional(),
});

// ─── Preferences Schema ───
export const preferencesSchema = z.object({
  emailNotifications: z.boolean().default(true),
  pushNotifications: z.boolean().default(true),
  smsNotifications: z.boolean().default(false),
  recommendationMode: z.enum(["detailed", "quick"]).default("detailed"),
  currency: z.string().default("INR"),
  darkMode: z.boolean().default(true),
});

// ─── Simulate Schema ───
export const simulateSchema = z.object({
  monthlySpend: z.number().positive("Monthly spend must be positive"),
  months: z.number().min(1).max(60).default(12),
  category: z.string().optional(),
});

export type EmailOtpInput = z.infer<typeof emailOtpSchema>;
export type VerifyEmailOtpInput = z.infer<typeof verifyEmailOtpSchema>;
export type PhoneOtpInput = z.infer<typeof phoneOtpSchema>;
export type VerifyPhoneOtpInput = z.infer<typeof verifyPhoneOtpSchema>;
export type CreateCardInput = z.infer<typeof createCardSchema>;
export type UpdateCardInput = z.infer<typeof updateCardSchema>;
export type RecommendInput = z.infer<typeof recommendSchema>;
export type PreferencesInput = z.infer<typeof preferencesSchema>;
export type SimulateInput = z.infer<typeof simulateSchema>;
