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
import { type ThemeStyle, useSyncDataStyle } from "@/hooks/use-sync-data-style"
import { useSyncDataTheme } from "@/hooks/use-sync-data-theme"
import { type Theme } from "@space-man/react-theme-animation"
import { Leaf, Monitor, Moon, Palette, Sun } from "lucide-react"
import * as React from "react"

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

export function ToggleTheme({ className }: { className?: string }) {
  const { ref, theme, handleThemeSwitch } = useSyncDataTheme()
  const { style, setStyle } = useSyncDataStyle()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          ref={ref as React.RefObject<HTMLButtonElement>}
          aria-label="Open theme menu"
          className={className}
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
          onValueChange={(v) => setStyle(v as ThemeStyle)}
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
