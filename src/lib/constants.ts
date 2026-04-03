export const INDIAN_BANKS = [
  { name: "HDFC Bank", slug: "hdfc", domain: "hdfcbank.com" },
  { name: "ICICI Bank", slug: "icici", domain: "icicibank.com" },
  { name: "SBI Card", slug: "sbi", domain: "sbicard.com" },
  { name: "Axis Bank", slug: "axis", domain: "axisbank.com" },
  { name: "Kotak Mahindra", slug: "kotak", domain: "kotak.com" },
  { name: "IDFC First", slug: "idfc", domain: "idfcfirstbank.com" },
  { name: "RBL Bank", slug: "rbl", domain: "rblbank.com" },
  { name: "IndusInd Bank", slug: "indusind", domain: "indusind.com" },
  { name: "Yes Bank", slug: "yes", domain: "yesbank.in" },
  { name: "Standard Chartered", slug: "sc", domain: "sc.com" },
  { name: "HSBC", slug: "hsbc", domain: "hsbc.co.in" },
  { name: "Citi Bank", slug: "citi", domain: "citibank.com" },
  { name: "American Express", slug: "amex", domain: "americanexpress.com" },
  { name: "Bank of Baroda", slug: "bob", domain: "bankofbaroda.in" },
  { name: "Federal Bank", slug: "federal", domain: "federalbank.co.in" },
  { name: "Au Small Finance", slug: "au", domain: "aubank.in" },
  { name: "OneCard", slug: "onecard", domain: "getonecard.app" },
  { name: "Slice", slug: "slice", domain: "sliceit.com" },
  { name: "Fi Money", slug: "fi", domain: "fi.money" },
  { name: "Jupiter", slug: "jupiter", domain: "jupiter.money" },
] as const;

export const CARD_CATEGORIES = [
  "Grocery",
  "Dining",
  "Fuel",
  "Travel",
  "Online Shopping",
  "Electronics",
  "Utilities",
  "Entertainment",
  "Healthcare",
  "Education",
  "Insurance",
  "Government",
  "Rent",
  "EMI",
  "International",
  "Other",
] as const;

export const REWARD_TYPES = [
  "Points",
  "Cashback",
  "Miles",
  "Voucher",
] as const;

export const URGENCY_LEVELS = ["high", "medium", "low"] as const;

export const OPPORTUNITY_TYPES = [
  "milestone_near",
  "points_expiry",
  "bonus_offer",
  "spend_optimization",
  "new_benefit",
] as const;

export function getBankLogoUrl(domain: string): string {
  return `https://logo.clearbit.com/${domain}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPoints(points: number): string {
  if (points >= 10000) return `${(points / 1000).toFixed(1)}K`;
  return points.toLocaleString("en-IN");
}

// Bank color themes for card visuals
export const BANK_COLORS: Record<string, { from: string; to: string; accent: string }> = {
  hdfc: { from: "#004B87", to: "#002D62", accent: "#ED1C24" },
  icici: { from: "#F58220", to: "#B85400", accent: "#FFFFFF" },
  sbi: { from: "#22409A", to: "#1A2D6E", accent: "#FFFFFF" },
  axis: { from: "#97144D", to: "#6B0F38", accent: "#FFFFFF" },
  kotak: { from: "#ED1C24", to: "#A80D15", accent: "#FFFFFF" },
  idfc: { from: "#9C1D26", to: "#6E1018", accent: "#FFFFFF" },
  rbl: { from: "#21409A", to: "#152D6E", accent: "#E8B923" },
  indusind: { from: "#1A1A6C", to: "#12124C", accent: "#E44D26" },
  yes: { from: "#0066B3", to: "#004880", accent: "#FFFFFF" },
  sc: { from: "#0072AA", to: "#005077", accent: "#FFFFFF" },
  hsbc: { from: "#DB0011", to: "#9A000C", accent: "#FFFFFF" },
  citi: { from: "#003B70", to: "#002850", accent: "#FFFFFF" },
  amex: { from: "#006FCF", to: "#004E91", accent: "#FFFFFF" },
  bob: { from: "#F47920", to: "#D15F00", accent: "#FFFFFF" },
  federal: { from: "#F7A800", to: "#C68600", accent: "#1A237E" },
  au: { from: "#FF6B35", to: "#CC4400", accent: "#FFFFFF" },
  onecard: { from: "#1A1A2E", to: "#0F0F1A", accent: "#00FF88" },
  slice: { from: "#6C63FF", to: "#4F46CC", accent: "#FFFFFF" },
  fi: { from: "#7B61FF", to: "#5A42CC", accent: "#FFFFFF" },
  jupiter: { from: "#6366F1", to: "#4338CA", accent: "#FFFFFF" },
};

export function getBankColors(slug: string) {
  return BANK_COLORS[slug] || { from: "#374151", to: "#1F2937", accent: "#F9FAFB" };
}
