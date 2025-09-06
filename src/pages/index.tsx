import { Demo } from "@/components/landing-page/demo"
import { SignInButton } from "@/components/landing-page/sign-in-button"
import { MetaTags } from "@/components/meta-tags"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { PricingCard } from "@/pages/pricing"
import { useThemeAnimation } from "@space-man/react-theme-animation"
import { Clapperboard } from "lucide-react"
import { Noto_Sans_Mono } from "next/font/google"
import Link from "next/link"
import { useEffect, useState } from "react"

const notoSans = Noto_Sans_Mono({
  subsets: ["latin"],
  weight: ["900"],
  variable: "--font-noto-sans",
})

function useTypewriter(text: string, speed = 150) {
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
  const { setTheme, theme } = useThemeAnimation()

  // Force light theme
  useEffect(() => {
    const previousTheme = theme
    setTheme("light")

    // Restore the previous theme when component unmounts
    return () => {
      if (previousTheme) {
        setTheme(previousTheme)
      }
    }
  }, [])

  const [isSignButtonOpen, setIsSignButtonOpen] = useState(false)
  const { text: typewriterText, isComplete } = useTypewriter("One Place.")

  function handleSignButtonOpen() {
    setIsSignButtonOpen((prev) => !prev)
  }

  return (
    <>
      <MetaTags
        description="Create faster with AI while maintaining full control over your creative process. Save hours in the process."
        type="website"
      />

      <div className="mx-auto flex min-h-screen max-w-7xl flex-col">
        <div className="sticky top-0 bg-background/80 backdrop-blur-sm">
          <div className="container flex items-center justify-between py-2">
            <h1 className="text-2xl font-bold">epicscript</h1>

            <div className="flex items-center gap-2">
              <Button variant="ghost" className="text-base" asChild>
                <Link href="/pricing">Pricing</Link>
              </Button>

              <SignInButton
                isSignButtonOpen={isSignButtonOpen}
                handleSignButtonOpen={handleSignButtonOpen}
              />

              <Button variant="outline" className="hidden sm:block" asChild>
                <Link href="https://dub.sh/danieltwitter" target="_blank">
                  By @medanielmarques
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <main>
          {/* Hero Section */}
          <section className="container flex flex-col items-center justify-center py-10 text-center md:py-20">
            <h1 className="mb-3 flex max-w-5xl flex-col gap-2 text-4xl font-extrabold tracking-tight md:mb-6 md:text-6xl">
              <span className={cn(notoSans.className)}>
                Research, Write and Record.
              </span>
            </h1>

            <h1
              className={cn(
                notoSans.className,
                "mb-10 flex max-w-5xl flex-col gap-2 text-4xl font-extrabold tracking-tight sm:flex-row md:gap-8 md:text-6xl",
              )}
            >
              <span>All in</span>
              <span className="relative inline-flex">
                <span className="relative">{typewriterText}</span>
                {isComplete && (
                  <span className="absolute -inset-x-2 -bottom-0.5 h-3 bg-emerald-500/30 md:-bottom-0.5 md:h-4" />
                )}
              </span>
            </h1>

            <p className="mb-12 max-w-3xl text-xl font-medium leading-relaxed">
              Create faster with AI while still owning your creative process.
              Save hours of work.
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

          <section className="container mb-20">
            <Demo />
          </section>

          {/* Features Section */}
          <section className="container py-10">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-extrabold md:text-4xl">
                Why Epic Script?
              </h2>

              <p className="mb-6 text-lg leading-normal md:text-xl">
                Tired of switching between{" "}
                <span className="font-bold text-primary underline">
                  countless tools
                </span>{" "}
                to create your content? Epic Script is the one-stop solution for
                all your content creation needs.
              </p>

              <p className="text-lg leading-normal md:text-xl">
                With epicscript, you still have{" "}
                <span className="font-bold text-primary underline">
                  full control
                </span>{" "}
                over your creative process. You can always edit the script, add
                your own voice and have AI assist you whenever you{" "}
                <span className="font-bold text-primary underline">
                  need inspiration
                </span>
                .
              </p>
            </div>

            <div className="hidden md:block">
              <h2 className="mb-4 text-center text-3xl font-extrabold md:text-3xl">
                See it for yourself:
              </h2>

              <div className="mb-12 text-center">
                <div className="mx-auto w-full">
                  <div
                    style={{
                      position: "relative",
                      boxSizing: "content-box",
                      maxHeight: "80svh",
                      width: "100%",
                      aspectRatio: "1.7777777777777777",
                      padding: "40px 0",
                    }}
                  >
                    <iframe
                      src="https://app.supademo.com/embed/cmbmb1tjh9optsn1rcz3uhmkc?embed_v=2"
                      loading="lazy"
                      title="Supademo Demo"
                      allow="clipboard-write"
                      allowFullScreen
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <h2 className="mb-12 text-center text-3xl font-extrabold md:text-4xl">
              And more...
            </h2>

            <div className="mx-auto grid w-full place-items-center gap-8 lg:grid-cols-3">
              <Feature
                title="Export"
                description="Export your scripts in various formats for different platforms"
              />

              <Feature
                title="Share"
                description="Share your scripts and receive feedback from your team in real time"
              />
            </div>
          </section>

          <PricingCard />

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

          <footer className="container flex flex-col items-center justify-center gap-6 border-t p-8">
            <Button variant="outline" className="sm:hidden" asChild>
              <Link href="https://dub.sh/danieltwitter" target="_blank">
                By @medanielmarques
              </Link>
            </Button>

            <div className="flex flex-col items-center gap-3">
              <h3 className="text-sm font-semibold text-foreground">Legal</h3>
              <div className="flex flex-col items-center gap-2">
                <Link
                  href="/privacy-policy"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms-and-conditions"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Terms of Service
                </Link>
                <Link
                  href="/refund-policy"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Refund Policy
                </Link>
              </div>
            </div>

            <div className="w-full border-t pt-4 text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} DANIEL MARQUES PINTO CONSULTORIA EM
              TECNOLOGIA DA INFORMACAO LTDA. All rights reserved.
            </div>
          </footer>
        </main>
      </div>
    </>
  )
}

function FeatureVideo({
  videoUrl,
  autoplay = true,
}: {
  videoUrl: string
  autoplay?: boolean
}) {
  return (
    <div className="rounded-2xl bg-primary/20">
      <video
        className="rounded-2xl bg-cover object-cover p-px"
        controls={false}
        autoPlay={autoplay}
        loop
        muted
      >
        <source src={videoUrl} type="video/mp4" />
      </video>
    </div>
  )
}

function Feature({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <Card className="max-w-xl p-4">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>

      <CardContent>
        <p>{description}</p>
      </CardContent>
    </Card>
  )
}
