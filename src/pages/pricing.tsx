import { PricingPlanCard } from "@/components/landing-page/pricing-plan-card"
import { SignInButton } from "@/components/landing-page/sign-in-button"
import { MetaTags } from "@/components/meta-tags"
import { Button } from "@/components/ui/button"
import {
  type Environments,
  type Paddle,
  initializePaddle,
} from "@paddle/paddle-js"
import { useThemeAnimation } from "@space-man/react-theme-animation"
import Link from "next/link"
import { useEffect, useState } from "react"

const PRICE_IDS = {
  DRAFT: "pri_01jznbwc0g2e5tap56rmpc847r",
  STORYBOARD: "pri_01jznbwc0g2e5tap56rmpc847r",
  SHOWRUNNER: "pri_01jznbwc0g2e5tap56rmpc847r",
}

export default function Pricing() {
  const { setTheme, theme } = useThemeAnimation()
  const [paddle, setPaddle] = useState<Paddle | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [priceId, setPriceId] = useState<string | null>(null)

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

  function handleSignButtonOpen() {
    setIsSignButtonOpen((prev) => !prev)
  }

  return (
    <div className="bg-background/80">
      <MetaTags
        description="Choose the plan that's right for you."
        type="website"
      />

      <div className="sticky top-0 backdrop-blur-sm">
        <div className="container flex items-center justify-between py-2">
          <h1 className="text-2xl font-bold">epicscript</h1>

          <div className="flex items-center gap-2">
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

      <PricingCard />

      {/* Free Trial Section */}
      <div className="mt-16 text-center">
        <div className="mx-auto max-w-2xl rounded-lg border bg-gradient-to-r from-primary/5 to-accent/5 p-8">
          <h3 className="mb-4 text-2xl font-bold text-foreground">
            Start Free Today
          </h3>
          <p className="mb-6 text-muted-foreground">
            Get 2 free credits to test Epic Script. No credit card required.
          </p>
          <Button size="lg" className="mb-4">
            Start Free Trial
          </Button>
          <p className="text-sm text-muted-foreground">
            Perfect for creating your first scripts and seeing the magic happen.
          </p>
        </div>
      </div>

      <footer className="container flex flex-col items-center justify-center gap-6 border-t p-8">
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
    </div>
  )
}

function BillingToggle({
  isAnnual,
  setIsAnnual,
}: {
  isAnnual: boolean
  setIsAnnual: (isAnnual: boolean) => void
}) {
  return (
    <div className="mb-8 flex flex-col items-center">
      <div className="mb-2 mr-6 w-64 sm:hidden sm:w-auto">
        <p className="text-right text-xs font-bold text-primary">
          (2 months free)
        </p>
      </div>

      <div className="flex rounded-lg bg-muted p-1">
        <Button
          onClick={() => setIsAnnual(false)}
          variant={!isAnnual ? "default" : "ghost"}
          className="w-32 sm:w-60"
        >
          <span>Monthly</span>
        </Button>

        <Button
          onClick={() => setIsAnnual(true)}
          variant={isAnnual ? "default" : "ghost"}
          className="w-32 sm:w-60"
        >
          <span className="block sm:hidden">Yearly</span>
          <span className="hidden sm:block">Yearly (2 months free)</span>
        </Button>
      </div>
    </div>
  )
}

export function PricingCard() {
  const [isAnnual, setIsAnnual] = useState(true)

  return (
    <section className="">
      <div className="mx-auto max-w-screen-xl px-4 py-8 lg:px-6 lg:py-16">
        <div className="mx-auto mb-8 max-w-screen-md text-center lg:mb-12">
          <h2 className="mb-4 text-4xl font-extrabold tracking-tight text-foreground">
            Simple, Transparent Pricing
          </h2>
          <p className="mb-5 font-light text-muted-foreground sm:text-xl">
            Choose the perfect plan for your content creation needs. Start with
            2 free credits!
          </p>

          {/* Credit Explanation */}
          <div className="mx-auto mb-8 max-w-2xl rounded-lg bg-muted p-6">
            <h3 className="mb-3 text-lg font-semibold text-foreground">
              How Credits Work
            </h3>
            <div className="text-sm text-muted-foreground">
              <p className="mb-2">
                • <strong>5-30 minutes script</strong> → 1 credit
              </p>
              <p>
                • <strong>30-60 minutes script</strong> → 2 credits
              </p>
            </div>
          </div>

          {/* Billing Toggle */}
          <BillingToggle isAnnual={isAnnual} setIsAnnual={setIsAnnual} />
        </div>

        <div className="mx-auto flex w-fit flex-col gap-12 sm:flex-row">
          <PricingPlanCard
            heading="Essentials"
            subHeading="Ideal for active content creators"
            monthlyPrice={29}
            annualPrice={24}
            isAnnual={isAnnual}
            features={[
              "<strong>8-10 scripts</strong> per month",
              "AI-powered script generation",
              "Research assistant",
              "Export in multiple formats",
            ]}
            buttonText="Get started"
            buttonHref={`/checkout/${PRICE_IDS.DRAFT}`}
          />

          <PricingPlanCard
            heading="Creator"
            subHeading="For growing content teams"
            monthlyPrice={54}
            annualPrice={45}
            isAnnual={isAnnual}
            isPopular={true}
            features={[
              "<strong>16-20 scripts</strong> per month",
              "AI-powered script generation",
              "Research assistant",
              "Export in multiple formats",
            ]}
            buttonText="Get started"
            buttonHref={`/checkout/${PRICE_IDS.STORYBOARD}`}
          />

          <PricingPlanCard
            heading="Executive Producer"
            subHeading="For professional content studios"
            monthlyPrice={110}
            annualPrice={90}
            isAnnual={isAnnual}
            features={[
              "<strong>35-40 scripts</strong> per month",
              "AI-powered script generation",
              "Research assistant",
              "Export in multiple formats",
            ]}
            buttonText="Get started"
            buttonHref={`/checkout/${PRICE_IDS.SHOWRUNNER}`}
          />
        </div>
      </div>
    </section>
  )
}
