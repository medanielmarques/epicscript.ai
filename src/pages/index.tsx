import { Demo } from "@/components/landing-page/demo"
import { SignInButton } from "@/components/landing-page/sign-in-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import { useState } from "react"

export default function HomePage() {
  const { setTheme } = useTheme()
  // if (typeof window !== "undefined") setTheme("light")

  const [isSignButtonOpen, setIsSignButtonOpen] = useState(false)

  function handleSignButtonOpen() {
    setIsSignButtonOpen((prev) => !prev)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="sticky top-0 border-b bg-background/80 backdrop-blur-sm">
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
        <section className="container flex flex-col items-center justify-center py-20 text-center">
          <Badge
            className="mb-6 border-primary/30 px-4 text-sm"
            variant="outline"
          >
            ✨ Step up your content creation
          </Badge>

          <h1 className="mb-6 flex max-w-5xl flex-col gap-2 text-5xl font-bold tracking-tight md:text-6xl">
            <span className="">Research, Write and Record.</span>
          </h1>

          <h1 className="mb-10 flex max-w-5xl gap-8 text-5xl font-bold tracking-tight md:text-6xl">
            <span>All in</span>

            <span className="relative inline-block">
              <span className="relative z-10">one place.</span>
              <span className="absolute -inset-x-2 bg-ring/90 md:-bottom-0.5 md:h-4" />
            </span>
          </h1>

          <p className="mb-12 max-w-3xl text-xl font-medium">
            Save hours of research and writing time with Epic Script.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Button
              className="gap-3 rounded-xl px-16 py-7 text-xl font-semibold"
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
            <h2 className="mb-4 text-3xl font-bold">
              Everything you need to create exceptional content
            </h2>
            <p className="text-xl text-muted-foreground">
              Powerful tools that transform your ideas into scripts
              professionals
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <Feature
              icon={Brain}
              title="Smart Search"
              description="Chat with AI that understands your script and helps with relevant searches instantly"
            />
            <Feature
              icon={Wand2}
              title="Script Generation"
              description="Create complete scripts or receive smart suggestions while writing"
            />
            <Feature
              icon={Share2}
              title="Team Collaboration"
              description="Share your scripts and receive feedback from your team in real time"
            />
            <Feature
              icon={FileText}
              title="Production Notes"
              description="Visual, audio and engagement tips to improve your content"
            />
            <Feature
              icon={Clock}
              title="Time Saving"
              description="Reduce the time spent on research and writing"
            />
            <Feature
              icon={Video}
              title="Flexible Export"
              description="Export your scripts in various formats for different platforms"
            />
          </div>
        </section>

        {/* How It Works Section */}
        <section className="container py-20">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold">How it works</h2>
            <p className="text-xl text-muted-foreground">
              Three simple steps to transform your ideas into quality content
            </p>
          </div>
          <div className="mx-auto flex max-w-2xl flex-col gap-8">
            <Step
              number={1}
              title="Search with AI"
              description="Use our AI assistant to search and organize relevant information for your content"
            />
            <Step
              number={2}
              title="Write your script"
              description="Create your script with the help of AI, which suggests improvements and complements your ideas"
            />
            <Step
              number={3}
              title="Produce and share"
              description="Receive production tips, export in various formats and collaborate with your team"
            />
          </div>
        </section>

        {/* Testimonials Section */}
        {/* <section className="container py-20">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold">What our users say</h2>
            <p className="text-xl text-muted-foreground">
              Content creators who transformed their production with Epic Script
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <Testimonial
              quote="Reduced by half the time I spent researching for my videos. The AI really understands the context of what I'm creating."
              author="Ana Silva"
              role="YouTuber Tech"
            />
            <Testimonial
              quote="The production tips are an incredible differentiator. Helped me a lot to improve the quality of my videos."
              author="Pedro Santos"
              role="Educational Content Creator"
            />
            <Testimonial
              quote="The collaboration with my team became much easier. Now everyone has access to the script and can contribute."
              author="Mariana Costa"
              role="Content Producer"
            />
          </div>
        </section> */}

        {/* CTA Section */}
        <section className="container py-20">
          <div className="rounded-2xl bg-primary px-8 py-16 text-center text-primary-foreground">
            <h2 className="mb-4 text-3xl font-bold">
              Start creating better content today
            </h2>
            <p className="mb-8 text-xl">
              Join other creators who are changing their content creation
            </p>

            <Button
              variant="secondary"
              className="gap-3 rounded-xl px-16 py-7 text-xl font-semibold"
            >
              Start creating now <Clapperboard className="size-5" />
            </Button>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t">
          <div className="container py-12">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <h3 className="mb-4 text-lg font-semibold">Epic Script</h3>
                <p className="text-sm text-muted-foreground">
                  Change the way creators produce content
                </p>
              </div>
              <div>
                <h3 className="mb-4 text-lg font-semibold">Product</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>Features</li>
                  <li>Prices</li>
                  <li>FAQ</li>
                </ul>
              </div>
              <div>
                <h3 className="mb-4 text-lg font-semibold">Company</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>About us</li>
                  <li>Blog</li>
                  <li>Contact</li>
                </ul>
              </div>
              <div>
                <h3 className="mb-4 text-lg font-semibold">Legal</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>Terms of Use</li>
                  <li>Privacy</li>
                  <li>Cookies</li>
                </ul>
              </div>
            </div>
            <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} Epic Script. All rights reserved.
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}

function Feature({
  icon: Icon,
  title,
  description,
}: {
  icon: any
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="rounded-full p-3">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  )
}

function Testimonial({
  quote,
  author,
  role,
}: {
  quote: string
  author: string
  role: string
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="flex flex-col gap-4 p-6">
        <p className="text-lg text-muted-foreground">&ldquo;{quote}&rdquo;</p>
        <div>
          <p className="font-semibold">{author}</p>
          <p className="text-sm text-muted-foreground">{role}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function Step({
  number,
  title,
  description,
}: {
  number: number
  title: string
  description: string
}) {
  return (
    <div className="flex gap-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
        {number}
      </div>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
