import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  type Theme,
  ThemeAnimationType,
  useThemeAnimation,
} from "@space-man/react-theme-animation"
import { Monitor, Moon, Sun } from "lucide-react"

function getThemeIcon(theme: Theme): React.ReactNode {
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

export function ToggleTheme() {
  const { switchTheme, ref, theme } = useThemeAnimation({
    themes: ["light", "dark", "system"],
    animationType: ThemeAnimationType.CIRCLE,
    duration: 900,
  })

  const handleThemeSwitch = async (newTheme: Theme) => {
    await switchTheme(newTheme)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" ref={ref as any}>
          {getThemeIcon(theme)}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleThemeSwitch("light")}>
          <Sun className="mr-2 h-4 w-4" />
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleThemeSwitch("dark")}>
          <Moon className="mr-2 h-4 w-4" />
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleThemeSwitch("system")}>
          <Monitor className="mr-2 h-4 w-4" />
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
