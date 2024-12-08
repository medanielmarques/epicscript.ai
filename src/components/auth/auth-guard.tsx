import { useSupabaseClient } from "@supabase/auth-helpers-react"
import { useRouter } from "next/router"
import { type ReactNode, useEffect } from "react"

// Lista de rotas públicas que não precisam de autenticação
const PUBLIC_ROUTES = ["/"]

type AuthGuardProps = {
  children: ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const supabase = useSupabaseClient()
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      const isPublicRoute = PUBLIC_ROUTES.includes(router.pathname)

      if (!session && !isPublicRoute) {
        router.push("/")
      } else if (session && router.pathname === "/") {
        router.push("/user")
      }
    }

    checkAuth()

    // Opcional: escutar mudanças na sessão
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      checkAuth()
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase, router])

  return <>{children}</>
}
