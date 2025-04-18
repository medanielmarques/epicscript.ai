import { env } from "@/env"
import * as Sentry from "@sentry/nextjs"
import { useSupabaseClient } from "@supabase/auth-helpers-react"
import { useRouter } from "next/router"
import { type ReactNode, useEffect } from "react"

const PROTECTED_ROUTES = ["/scripts"]

type AuthGuardProps = {
  children: ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const supabase = useSupabaseClient()
  const router = useRouter()

  useEffect(() => {
    if (Boolean(env.NEXT_PUBLIC_IS_E2E_TEST)) return

    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
        router.pathname.startsWith(route),
      )

      if (!session && isProtectedRoute) {
        void router.push("/")
      } else if (
        process.env.NODE_ENV !== "development" &&
        session &&
        router.pathname === "/"
      ) {
        void router.push("/scripts/folder/home")
      }
    }

    // Initial check
    void checkAuth()

    // Listen to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // Immediately check and redirect if needed
      if (
        !session &&
        PROTECTED_ROUTES.some((route) => router.pathname.startsWith(route))
      ) {
        void router.push("/")
      }

      Sentry.setUser({
        id: session?.user.id,
        email: session?.user.email,
      })
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase, router])

  return <>{children}</>
}
