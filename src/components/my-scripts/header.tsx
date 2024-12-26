import { Button } from "@/components/ui/button"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { useSupabaseClient } from "@supabase/auth-helpers-react"
import Link from "next/link"
import { useRouter } from "next/router"

export function Header() {
  const supabaseClient = useSupabaseClient()
  const router = useRouter()

  const handleSignOut = async () => {
    await supabaseClient.auth.signOut()
    router.push("/")
  }

  return (
    <header className="border-b border-border bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          EpicScript
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={handleSignOut}>
            Sign out
          </Button>
          <ToggleTheme />
        </div>
      </div>
    </header>
  )
}
