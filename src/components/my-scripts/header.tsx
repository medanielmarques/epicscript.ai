import { Button } from "@/components/ui/button"
import { ToggleTheme, ToggleThemeAnimated } from "@/components/ui/toggle-theme"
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
      <div className="mx-auto flex h-16 items-center justify-between px-4 sm:container">
        <Link href="/" className="text-xl font-bold">
          epicscript
        </Link>

        <div className="flex items-center gap-0 sm:gap-2">
          <Button variant="ghost" className="hidden md:block">
            <Link href="/roadmap">Product Roadmap</Link>
          </Button>

          <Button variant="ghost" onClick={handleSignOut}>
            Sign out
          </Button>
          <ToggleThemeAnimated />
        </div>
      </div>
    </header>
  )
}
