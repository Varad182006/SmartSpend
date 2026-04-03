"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCardStore } from "@/stores/card-store";
import type { CardWithRelations, ApiResponse } from "@/types";
import type { CreateCardInput, UpdateCardInput } from "@/lib/validations";
import { toast } from "sonner";

async function fetchCards(): Promise<CardWithRelations[]> {
  const res = await fetch("/api/cards");
  const data: ApiResponse<CardWithRelations[]> = await res.json();
  if (!data.success) throw new Error(data.error || "Failed to fetch cards");
  return data.data || [];
}

async function fetchCard(id: string): Promise<CardWithRelations> {
  const res = await fetch(`/api/cards/${id}`);
  const data: ApiResponse<CardWithRelations> = await res.json();
  if (!data.success) throw new Error(data.error || "Failed to fetch card");
  return data.data!;
}

export function useCards() {
  const setCards = useCardStore((s) => s.setCards);

  return useQuery({
    queryKey: ["cards"],
    queryFn: async () => {
      const cards = await fetchCards();
      setCards(cards);
      return cards;
    },
  });
}

export function useCard(id: string) {
  return useQuery({
    queryKey: ["cards", id],
    queryFn: () => fetchCard(id),
    enabled: !!id,
  });
}

export function useCreateCard() {
  const queryClient = useQueryClient();
  const addCard = useCardStore((s) => s.addCard);

  return useMutation({
    mutationFn: async (input: CreateCardInput) => {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data: ApiResponse<CardWithRelations> = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to create card");
      return data.data!;
    },
    onSuccess: (card) => {
      addCard(card);
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Card added successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateCard() {
  const queryClient = useQueryClient();
  const updateCard = useCardStore((s) => s.updateCard);

  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: UpdateCardInput }) => {
      const res = await fetch(`/api/cards/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data: ApiResponse<CardWithRelations> = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to update card");
      return data.data!;
    },
    onSuccess: (card) => {
      updateCard(card.id, card);
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      queryClient.invalidateQueries({ queryKey: ["cards", card.id] });
      toast.success("Card updated successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useDeleteCard() {
  const queryClient = useQueryClient();
  const removeCard = useCardStore((s) => s.removeCard);

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/cards/${id}`, { method: "DELETE" });
      const data: ApiResponse = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to delete card");
      return id;
    },
    onSuccess: (id) => {
      removeCard(id);
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Card deleted successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
