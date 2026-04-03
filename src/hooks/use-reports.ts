"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, MonthlyReport } from "@/types";

export function useMonthlyReport(month: string) {
  return useQuery({
    queryKey: ["reports", month],
    queryFn: async () => {
      const res = await fetch(`/api/reports?month=${month}`);
      const data: ApiResponse<MonthlyReport> = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to fetch");
      return data.data || null;
    },
    enabled: !!month,
  });
}
