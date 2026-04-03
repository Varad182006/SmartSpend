"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiResponse, OpportunityData } from "@/types";
import { toast } from "sonner";

export function useOpportunities() {
  return useQuery({
    queryKey: ["opportunities"],
    queryFn: async () => {
      const res = await fetch("/api/opportunities");
      const data: ApiResponse<OpportunityData[]> = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to fetch");
      return data.data || [];
    },
  });
}

export function useDismissOpportunity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/opportunities/dismiss/${id}`, {
        method: "POST",
      });
      const data: ApiResponse = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to dismiss");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      toast.success("Opportunity dismissed");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useGenerateOpportunities() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/opportunities/generate", { method: "POST" });
      const data: ApiResponse = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to generate");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      toast.success("New opportunities generated!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
