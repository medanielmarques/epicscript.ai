import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  ThemeAnimationType,
  useSpacemanTheme,
  useThemeAnimation,
} from "@space-man/react-theme-animation"
import { Monitor, Moon, Sun } from "lucide-react"

export function ToggleTheme() {
  const { setTheme } = useThemeAnimation()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Sun className="h-[1rem] w-[1rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1rem] w-[1rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ToggleThemeSimplified() {
  const { setTheme, theme } = useThemeAnimation()

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
    >
      {theme === "light" ? (
        <Sun className="h-[1rem] w-[1rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      ) : (
        <Moon className="h-[1rem] w-[1rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}

export function ToggleThemeAnimated() {
  const { theme, switchTheme, ref } = useThemeAnimation({
    themes: ["light", "dark", "system"],
    animationType: ThemeAnimationType.CIRCLE,
    duration: 500,
  })

  const handleThemeSwitch = async (newTheme: "light" | "dark" | "system") => {
    await switchTheme(newTheme)
  }

  const getThemeIcon = () => {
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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" ref={ref as any}>
          {getThemeIcon()}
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

export function ToggleThemeSimplifiedAnimated() {
  const { theme, toggleTheme, ref } = useThemeAnimation({
    themes: ["light", "dark"],
    animationType: ThemeAnimationType.CIRCLE,
    duration: 500,
  })

  const handleToggle = async () => {
    await toggleTheme()
  }

  return (
    <Button variant="ghost" size="icon" onClick={handleToggle} ref={ref as any}>
      {theme === "light" ? (
        <Sun className="h-[1rem] w-[1rem]" />
      ) : (
        <Moon className="h-[1rem] w-[1rem]" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}

// Version using SpacemanThemeProvider context
export function ToggleThemeWithProvider() {
  const { theme, switchTheme, ref } = useSpacemanTheme()

  const handleThemeSwitch = async (newTheme: "light" | "dark" | "system") => {
    await switchTheme(newTheme)
  }

  const getThemeIcon = () => {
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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" ref={ref as any}>
          {getThemeIcon()}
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

// Simplified version using SpacemanThemeProvider context
export function ToggleThemeSimplifiedWithProvider() {
  const { theme, switchTheme, ref } = useSpacemanTheme()

  const handleToggle = async () => {
    const newTheme = theme === "light" ? "dark" : "light"
    await switchTheme(newTheme)
  }

  return (
    <Button variant="ghost" size="icon" onClick={handleToggle} ref={ref as any}>
      {theme === "light" ? (
        <Sun className="h-[1rem] w-[1rem]" />
      ) : (
        <Moon className="h-[1rem] w-[1rem]" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
