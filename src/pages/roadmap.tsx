import { Button } from "@/components/ui/button"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { UserButton } from "@clerk/nextjs"
import Link from "next/link"

export default function RoadmapPage() {
  return (
    <>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 items-center justify-between px-4 sm:container">
          <Link href="/" className="text-xl font-bold">
            EpicScript
          </Link>

          <h1 className="hidden text-xl font-bold md:block">Product Roadmap</h1>

          <div className="flex items-center gap-0 sm:gap-2">
            <Button variant="ghost">
              <Link href="/scripts/folder/home">My Scripts</Link>
            </Button>

            <div className="mr-2">
              <ToggleTheme />
            </div>

            <UserButton />
          </div>
        </div>
      </header>

      <div className="flex flex-col items-center justify-center gap-4 px-4 py-12">
        <p className="text-center">
          Let me know how I can improve Epic Script. Also see what I'm working
          on right now.
        </p>

        <p className="text-sm">
          <span className="font-bold">Daniel Marques</span>, Founder
        </p>

        <p className="text-xs text-muted-foreground">
          ps: You need to sign in to the board to give feedback/vote.
        </p>
      </div>

      <iframe
        src="https://epicscript.featurebase.app"
        className="h-screen w-full"
      />
    </>
  )
}
