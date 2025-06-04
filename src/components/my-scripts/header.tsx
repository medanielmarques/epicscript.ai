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
      <div className="mx-auto flex h-16 items-center justify-between px-4 sm:container">
        <Link href="/" className="text-xl font-bold">
          EpicScript
        </Link>

        <div className="flex items-center gap-0 sm:gap-2">
          <Button variant="ghost">
            <Link
              href="https://epicscript.featurebase.app"
              target="_blank"
              rel="noreferrer"
            >
              Roadmap
            </Link>
          </Button>

          <Button variant="ghost" onClick={handleSignOut}>
            Sign out
          </Button>
          <ToggleTheme />
        </div>
      </div>
    </header>
  )
}
