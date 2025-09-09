import { Button } from "@/components/ui/button"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { UserButton } from "@clerk/nextjs"
import Link from "next/link"

export function Header() {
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

          <div className="mr-2">
            <ToggleTheme />
          </div>

          <UserButton />
        </div>
      </div>
    </header>
  )
}
