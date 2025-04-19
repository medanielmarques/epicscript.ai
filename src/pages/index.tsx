import { Demo } from "@/components/landing-page/demo"
import { SignInButton } from "@/components/landing-page/sign-in-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Brain,
  Clapperboard,
  Clock,
  FileText,
  Share2,
  Video,
  Wand2,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

function useTypewriter(text: string, speed: number = 150) {
  const [displayText, setDisplayText] = useState("")
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    setDisplayText("")
    setIsComplete(false)
    let i = 0

    const timer = setInterval(() => {
      if (i <= text.length) {
        setDisplayText(text.slice(0, i))
        i++
        if (i > text.length) {
          setIsComplete(true)
          clearInterval(timer)
        }
      }
    }, speed)

    return () => clearInterval(timer)
  }, [text, speed])

  return { text: displayText, isComplete }
}

export default function HomePage() {
  const { setTheme } = useTheme()
  // if (typeof window !== "undefined") setTheme("light")

  const [isSignButtonOpen, setIsSignButtonOpen] = useState(false)
  const { text: typewriterText, isComplete } = useTypewriter("One Place.")

  function handleSignButtonOpen() {
    setIsSignButtonOpen((prev) => !prev)
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col">
      <div className="sticky top-0 bg-background/80 backdrop-blur-sm">
        <div className="container flex items-center justify-between py-2">
          <h1 className="text-2xl font-bold">epicscript</h1>

          <SignInButton
            isSignButtonOpen={isSignButtonOpen}
            handleSignButtonOpen={handleSignButtonOpen}
          />
        </div>
      </div>

      <main>
        {/* Hero Section */}
        <section className="container flex flex-col items-center justify-center py-10 text-center md:py-20">
          <Badge
            className="mb-6 border-primary/30 px-4 text-sm"
            variant="outline"
          >
            ✨ Step up your content creation
          </Badge>

          <h1 className="mb-3 flex max-w-5xl flex-col gap-2 text-4xl font-bold tracking-tight md:mb-6 md:text-6xl">
            <span className="">Research, Write and Record.</span>
          </h1>

          <h1 className="mb-10 flex max-w-5xl flex-col gap-2 text-4xl font-bold tracking-tight sm:flex-row md:gap-8 md:text-6xl">
            <span>All in</span>

            <span className="relative inline-flex">
              <span className="relative">{typewriterText}</span>
              {isComplete && (
                <span className="absolute -inset-x-2 -bottom-0.5 h-3 bg-emerald-500/30 md:-bottom-0.5 md:h-4" />
              )}
            </span>
          </h1>

          <p className="mb-12 max-w-3xl text-xl font-medium leading-relaxed">
            Transform your content creation with AI-powered research, writing
            and recording tools that saves you hours of work.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Button
              className="gap-3 rounded-xl px-8 py-7 text-base font-semibold md:px-16 md:text-xl"
              onClick={handleSignButtonOpen}
            >
              Start creating now <Clapperboard className="size-5" />
            </Button>
          </div>
        </section>

        <Demo />

        {/* Features Section */}
        <section className="container py-20">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              Why Epic Script?
            </h2>
            <p className="text-lg leading-relaxed md:text-xl">
              Tired of switching between all kinds of different tools to create
              your content? Epic Script is the one-stop solution for all your
              content creation needs.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <Feature
              imageUrl="https://sample-videos.com/img/Sample-jpg-image-10mb.jpg"
              title="Script Generation"
              description="Generate scripts optimized for retention and views"
            />
            <Feature
              imageUrl="https://sample-videos.com/img/Sample-jpg-image-10mb.jpg"
              title="AI Chat"
              description="Epic Script AI understands your script and helps with relevant information instantly"
            />

            <Feature
              imageUrl="https://sample-videos.com/img/Sample-jpg-image-10mb.jpg"
              title="Teleprompter"
              description="Need to change something at the last minute? Our built-in teleprompter got you"
            />

            <Feature
              imageUrl="https://sample-videos.com/img/Sample-jpg-image-10mb.jpg"
              title="Export"
              description="Export your scripts in various formats for different platforms"
            />
            <Feature
              imageUrl="https://sample-videos.com/img/Sample-jpg-image-10mb.jpg"
              title="Share"
              description="Share your scripts and receive feedback from your team in real time"
            />

            <Feature
              imageUrl="https://sample-videos.com/img/Sample-jpg-image-10mb.jpg"
              title="Production Notes"
              description="Visual, audio and engagement tips to improve your content"
            />
          </div>
        </section>

        {/* Testimonials Section will go here */}

        {/* CTA Section */}
        <section className="mx-auto px-4 py-20">
          <div className="rounded-2xl bg-primary px-4 py-12 text-center text-primary-foreground md:px-8 md:py-16">
            <h2 className="mb-4 text-2xl font-bold md:text-3xl">
              Start creating better content today
            </h2>

            <p className="mb-8 text-lg md:text-xl">
              Join other creators who are changing their content creation
            </p>

            <Button
              variant="secondary"
              className="gap-3 rounded-xl px-6 py-7 text-base font-semibold md:px-16 md:text-xl"
            >
              Start creating now <Clapperboard className="size-5" />
            </Button>
          </div>
        </section>

        {/* Footer */}
        <footer className="container border-t pb-12">
          <div className="mt-8 pt-8 text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Epic Script. All rights reserved.
          </div>
        </footer>
      </main>
    </div>
  )
}

function Feature({
  imageUrl,
  title,
  description,
}: {
  imageUrl: string
  title: string
  description: string
}) {
  return (
    <Card className="max-w-lg p-4">
      <img
        src={imageUrl}
        alt="Script Generation"
        className="h-48 w-full rounded-2xl object-cover"
      />

      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>

      <CardContent>
        <p>{description}</p>
      </CardContent>
    </Card>
  )
}
