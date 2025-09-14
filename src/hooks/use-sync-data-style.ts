import * as React from "react"

export type ThemeStyle = "default" | "ghibli"

export function useSyncDataStyle(initial: ThemeStyle = "default") {
  const [style, setStyle] = React.useState<ThemeStyle>(() => {
    if (typeof window === "undefined") return initial
    return (localStorage.getItem("script-style") as ThemeStyle) || initial
  })

  React.useEffect(() => {
    if (typeof document === "undefined") return
    document.documentElement.dataset.style = style
    localStorage.setItem("script-style", style)
  }, [style])

  return { style, setStyle }
}
