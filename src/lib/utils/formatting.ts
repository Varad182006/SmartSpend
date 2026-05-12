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
