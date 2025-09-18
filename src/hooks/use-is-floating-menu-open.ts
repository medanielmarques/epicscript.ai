import { create } from "zustand"

type IsFloatingMenuOpenState = {
  isFloatingMenuOpen: boolean
  setIsFloatingMenuOpen: (isFloatingMenuOpen: boolean) => void
}

export const useIsFloatingMenuOpen = create<IsFloatingMenuOpenState>((set) => ({
  isFloatingMenuOpen: false,
  setIsFloatingMenuOpen: (isFloatingMenuOpen) => set({ isFloatingMenuOpen }),
}))
