import {
  SpacemanThemeProvider,
  ThemeAnimationType,
} from "@space-man/react-theme-animation"
import { ComponentProps } from "react"

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof SpacemanThemeProvider>) {
  return (
    <SpacemanThemeProvider
      defaultTheme="system"
      themes={["light", "dark", "system"]}
      animationType={ThemeAnimationType.CIRCLE}
      duration={500}
    >
      {children}
    </SpacemanThemeProvider>
  )
}
