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
import { type ReactNode, useEffect, useState } from "react"

type ScriptStyle = "default" | "ghibli"

function useScriptStyle(initial: ScriptStyle = "default") {
  const [style, setStyle] = useState<ScriptStyle>(() => {
    if (typeof window === "undefined") return initial
    return (localStorage.getItem("script-style") as ScriptStyle) || initial
  })

  useEffect(() => {
    if (typeof document === "undefined") return
    document.documentElement.dataset.style = style // e.g. html[data-style="ghibli"]
    localStorage.setItem("script-style", style)
  }, [style])

  return { style, setStyle }
}

function getThemeIcon(theme: Theme): ReactNode {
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

function getStyleIcon(style: ScriptStyle): ReactNode {
  return style === "ghibli" ? (
    <Leaf className="h-[1rem] w-[1rem]" />
  ) : (
    <Palette className="h-[1rem] w-[1rem]" />
  )
}

export function ToggleTheme() {
  // color theme (light/dark/system) with animation
  const { switchTheme, ref, theme } = useThemeAnimation({
    themes: ["light", "dark", "system"],
    animationType: ThemeAnimationType.CIRCLE,
    duration: 900,
  })

  const { style, setStyle } = useScriptStyle()

  const handleThemeSwitch = async (newTheme: Theme) => {
    await switchTheme(newTheme)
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
