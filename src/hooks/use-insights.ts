"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiResponse, InsightsReport } from "@/types";
import { toast } from "sonner";

export function useInsights() {
  return useQuery({
    queryKey: ["insights"],
    queryFn: async () => {
      const res = await fetch("/api/insights");
      const data: ApiResponse<InsightsReport> = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to fetch");
      return data.data || null;
    },
  });
}

export function useGenerateInsights() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/insights", { method: "POST" });
      const data: ApiResponse<InsightsReport> = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to generate");
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      toast.success("Insights generated!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
