import {
  Theme,
  ThemeAnimationType,
  useThemeAnimation,
} from "@space-man/react-theme-animation"
import * as React from "react"

/**
 * Sincroniza html[data-theme] (e opcionalmente .dark) com a lib.
 * Mantém em dia também quando o SO muda (System).
 */
export function useSyncDataTheme() {
  const { switchTheme, ref, theme } = useThemeAnimation({
    themes: ["light", "dark", "system"],
    animationType: ThemeAnimationType.CIRCLE,
    duration: 900,
  })

  const handleThemeSwitch = async (newTheme: Theme) => {
    await switchTheme(newTheme)
  }

  React.useEffect(() => {
    const root = document.documentElement

    const apply = (t: "light" | "dark") => {
      root.dataset.theme = t
      root.classList.toggle("dark", t === "dark")
    }

    if (theme === "system") {
      const mql = window.matchMedia("(prefers-color-scheme: dark)")
      apply(mql.matches ? "dark" : "light")
      const handler = (e: MediaQueryListEvent) =>
        apply(e.matches ? "dark" : "light")
      mql.addEventListener?.("change", handler)
      return () => mql.removeEventListener?.("change", handler)
    } else {
      apply(theme)
    }
  }, [theme])

  return { ref, theme, handleThemeSwitch }
}
