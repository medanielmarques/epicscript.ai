import { ClerkProvider as ClerkNextJSProvider } from "@clerk/nextjs"
import { dark } from "@clerk/themes"
import { useThemeAnimation } from "@space-man/react-theme-animation"

type ClerkProviderProps = React.ComponentProps<typeof ClerkNextJSProvider>

export function ClerkProvider({
  children,
  appearance,
  ...props
}: ClerkProviderProps) {
  const { resolvedTheme } = useThemeAnimation()

  return (
    <ClerkNextJSProvider
      appearance={{
        theme: resolvedTheme === "dark" ? dark : "simple",
        ...appearance,
      }}
      {...props}
    >
      {children}
    </ClerkNextJSProvider>
  )
}
