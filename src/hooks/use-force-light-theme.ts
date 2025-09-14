import { useEffect } from "react"

export function useForceLightTheme() {
  useEffect(() => {
    const root = document.documentElement
    const previousTheme = root.dataset.theme

    root.dataset.theme = "light"
    document.documentElement.dataset.style = "default"

    // restaura ao sair da landing page
    return () => {
      if (previousTheme) {
        root.dataset.theme = previousTheme
        root.classList.toggle("dark", previousTheme === "dark")
      }
    }
  }, [])
}
