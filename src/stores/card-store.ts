import { create } from "zustand";
import type { CardWithRelations } from "@/types";

interface CardStore {
  cards: CardWithRelations[];
  selectedCard: CardWithRelations | null;
  isAddDialogOpen: boolean;
  isEditDialogOpen: boolean;
  setCards: (cards: CardWithRelations[]) => void;
  addCard: (card: CardWithRelations) => void;
  updateCard: (id: string, card: CardWithRelations) => void;
  removeCard: (id: string) => void;
  setSelectedCard: (card: CardWithRelations | null) => void;
  setAddDialogOpen: (open: boolean) => void;
  setEditDialogOpen: (open: boolean) => void;
}

export const useCardStore = create<CardStore>((set) => ({
  cards: [],
  selectedCard: null,
  isAddDialogOpen: false,
  isEditDialogOpen: false,
  setCards: (cards) => set({ cards }),
  addCard: (card) => set((state) => ({ cards: [...state.cards, card] })),
  updateCard: (id, card) =>
    set((state) => ({
      cards: state.cards.map((c) => (c.id === id ? card : c)),
    })),
  removeCard: (id) =>
    set((state) => ({
      cards: state.cards.filter((c) => c.id !== id),
    })),
  setSelectedCard: (card) => set({ selectedCard: card }),
  setAddDialogOpen: (open) => set({ isAddDialogOpen: open }),
  setEditDialogOpen: (open) => set({ isEditDialogOpen: open }),
}));
