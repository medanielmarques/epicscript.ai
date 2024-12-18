import { create } from "zustand"

type LoadingCardsStore = {
  loadingCards: number
  incrementLoading: () => void
  decrementLoading: () => void
}

export const useLoadingCardsStore = create<LoadingCardsStore>((set) => ({
  loadingCards: 0,
  incrementLoading: () =>
    set((state) => ({ loadingCards: state.loadingCards + 1 })),
  decrementLoading: () =>
    set((state) => ({ loadingCards: Math.max(0, state.loadingCards - 1) })),
}))
