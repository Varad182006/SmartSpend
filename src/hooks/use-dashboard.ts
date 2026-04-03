"use client";

import { useQuery } from "@tanstack/react-query";
import type {
  ApiResponse,
  DashboardStats,
  SavingsTrendItem,
  CategorySpendItem,
  CardPerformanceItem,
  RecommendationData,
} from "@/types";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const data: ApiResponse<T> = await res.json();
  if (!data.success) throw new Error(data.error || "Failed to fetch");
  return data.data!;
}

export function useStats() {
  return useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: () => fetchJson<DashboardStats>("/api/dashboard/stats"),
  });
}

export function useSavingsTrend() {
  return useQuery({
    queryKey: ["dashboard", "savings-trend"],
    queryFn: () => fetchJson<SavingsTrendItem[]>("/api/dashboard/savings-trend"),
  });
}

export function useCategorySpend() {
  return useQuery({
    queryKey: ["dashboard", "category-spend"],
    queryFn: () => fetchJson<CategorySpendItem[]>("/api/dashboard/category-spend"),
  });
}

export function useCardPerformance() {
  return useQuery({
    queryKey: ["dashboard", "card-performance"],
    queryFn: () => fetchJson<CardPerformanceItem[]>("/api/dashboard/card-performance"),
  });
}

export function useRecentActivity() {
  return useQuery({
    queryKey: ["dashboard", "recent-activity"],
    queryFn: () => fetchJson<RecommendationData[]>("/api/dashboard/recent-activity"),
  });
}

export function useMissedRewards() {
  return useQuery({
    queryKey: ["dashboard", "missed-rewards"],
    queryFn: async () => {
      try {
        const data = await fetchJson<{ total: number; items: { description: string; amount: number; category: string }[] }>("/api/dashboard/missed-rewards");
        return data;
      } catch {
        return { total: 0, items: [] };
      }
    },
  });
}
