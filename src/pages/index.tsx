import { EmailForm } from "@/components/landing-page/email-form"
import { Header } from "@/components/landing-page/header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  ArrowRight,
  Brain,
  Clock,
  FileText,
  PenLine,
  Share2,
  Text,
  TextCursor,
  Video,
  Wand2,
} from "lucide-react"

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
      <div className="rounded-full bg-indigo-100 p-3 dark:bg-indigo-900">
        <Icon className="h-6 w-6 text-indigo-600 dark:text-indigo-300" />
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
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
        {number}
      </div>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="sticky top-0 border-b bg-background/80 backdrop-blur-sm">
        <div className="container py-4">
          <Header />
        </div>
      </div>

      <main>
        {/* Hero Section */}
        <section className="container flex flex-col items-center justify-center py-20 text-center">
          <Badge className="mb-6 px-4 text-sm" variant="outline">
            ✨ Revolutionize your content creation
          </Badge>

          <h1 className="mb-6 flex flex-col gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-5xl font-bold tracking-tight text-transparent md:text-6xl">
            <span>Your AI content creator partner.</span>
            <span className="text-indigo-600">
              Research, write and produce 10x faster
            </span>
          </h1>

          <p className="mb-8 max-w-2xl text-xl text-muted-foreground">
            Save hours of research and writing time with our AI assistant. Share
            your scripts with your team and get feedback in real time.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Button
              variant="secondary"
              className="gap-3 rounded-xl bg-indigo-600 px-10 py-7 text-xl font-semibold text-white hover:bg-indigo-700"
            >
              Start writing <PenLine className="size-5" />
            </Button>
          </div>
        </section>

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
        <section className="container py-20">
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
        </section>

        {/* CTA Section */}
        <section className="container py-20">
          <div className="rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 px-8 py-16 text-center text-white">
            <h2 className="mb-4 text-3xl font-bold">
              Start creating better content today
            </h2>
            <p className="mb-8 text-xl">
              Join other creators who are revolutionizing their content creation
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="gap-2 bg-white text-indigo-600 hover:bg-white/90"
            >
              Start writing <ArrowRight className="h-4 w-4" />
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
                  Revolutionizing the way creators produce content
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
