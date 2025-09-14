import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  type Theme,
  ThemeAnimationType,
  useThemeAnimation,
} from "@space-man/react-theme-animation"
import { Leaf, Monitor, Moon, Palette, Sun } from "lucide-react"
import * as React from "react"

type ScriptStyle = "default" | "ghibli"

function useScriptStyle(initial: ScriptStyle = "default") {
  const [style, setStyle] = React.useState<ScriptStyle>(() => {
    if (typeof window === "undefined") return initial
    return (localStorage.getItem("script-style") as ScriptStyle) || initial
  })

  React.useEffect(() => {
    if (typeof document === "undefined") return
    document.documentElement.dataset.style = style
    localStorage.setItem("script-style", style)
  }, [style])

  return { style, setStyle }
}

function getThemeIcon(theme: Theme) {
  switch (theme) {
    case "light":
      return <Sun className="h-[1rem] w-[1rem]" />
    case "dark":
      return <Moon className="h-[1rem] w-[1rem]" />
    case "system":
      return <Monitor className="h-[1rem] w-[1rem]" />
    default:
      return <Sun className="h-[1rem] w-[1rem]" />
  }
}

/**
 * Sincroniza html[data-theme] (e opcionalmente .dark) com a lib.
 * Mantém em dia também quando o SO muda (System).
 */
function useSyncDataTheme(theme: Theme, enableDarkClass = true) {
  React.useEffect(() => {
    const root = document.documentElement

    const apply = (t: "light" | "dark") => {
      root.dataset.theme = t
      if (enableDarkClass) {
        root.classList.toggle("dark", t === "dark")
      }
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
  }, [theme, enableDarkClass])
}

export function ToggleTheme() {
  const { switchTheme, ref, theme } = useThemeAnimation({
    themes: ["light", "dark", "system"],
    animationType: ThemeAnimationType.CIRCLE,
    duration: 900,
  })

  const { style, setStyle } = useScriptStyle()

  // 🔄 garante que <html> tenha data-theme (e .dark se necessário)
  useSyncDataTheme(theme, true) // passe false se NÃO quiser a classe .dark

  const handleThemeSwitch = async (newTheme: Theme) => {
    await switchTheme(newTheme)
    // nada além disso: useSyncDataTheme cuida do html
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          ref={ref as any}
          aria-label="Open theme menu"
        >
          {getThemeIcon(theme)}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        {/* Group 1: Theme style */}
        <DropdownMenuLabel className="opacity-70">
          Theme style
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={style}
          onValueChange={(v) => setStyle(v as ScriptStyle)}
        >
          <DropdownMenuRadioItem value="default">
            <Palette className="mr-2 h-4 w-4" />
            Default
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="ghibli">
            <Leaf className="mr-2 h-4 w-4" />
            Ghibli
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        {/* Group 2: Appearance */}
        <DropdownMenuLabel className="opacity-70">Appearance</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(v) => handleThemeSwitch(v as Theme)}
        >
          <DropdownMenuRadioItem value="light">
            <Sun className="mr-2 h-4 w-4" />
            Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <Moon className="mr-2 h-4 w-4" />
            Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <Monitor className="mr-2 h-4 w-4" />
            System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
