import { useAuth, useUser } from "@clerk/nextjs"
import * as Sentry from "@sentry/nextjs"
import { useRouter } from "next/router"
import { type ReactNode, useEffect } from "react"

const PROTECTED_ROUTES = ["/scripts", "/checkout"]

type AuthGuardProps = {
  children: ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isSignedIn, isLoaded } = useAuth()
  const { user } = useUser()
  const router = useRouter()

  useEffect(() => {
    // Wait for Clerk to load before making auth decisions
    if (!isLoaded) return

    const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
      router.pathname.startsWith(route),
    )

    if (!isSignedIn && isProtectedRoute) {
      void router.push("/")
    } else if (
      process.env.NODE_ENV !== "development" &&
      isSignedIn &&
      router.pathname === "/"
    ) {
      void router.push("/scripts/folder/home")
    }

    // Set Sentry user info when user is available
    if (user) {
      Sentry.setUser({
        id: user.id,
        email: user.primaryEmailAddress?.emailAddress,
      })
    } else {
      Sentry.setUser(null)
    }
  }, [isLoaded, isSignedIn, user, router])

  return <>{children}</>
}
