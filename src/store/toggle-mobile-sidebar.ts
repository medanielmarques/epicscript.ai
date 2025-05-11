import { create } from "zustand"

type ToggleMobileSidebarStore = {
  isOpen: boolean
  toggle: () => void
}

const useMobileSidebarStore = create<ToggleMobileSidebarStore>((set) => ({
  isOpen: false,
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}))

export const useIsMobileSidebarOpen = () =>
  useMobileSidebarStore((state) => state.isOpen)

export const useToggleMobileSidebar = () =>
  useMobileSidebarStore((state) => state.toggle)
