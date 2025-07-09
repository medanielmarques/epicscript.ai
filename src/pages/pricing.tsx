import { SignInButton } from "@/components/landing-page/sign-in-button"
import { MetaTags } from "@/components/meta-tags"
import { Button } from "@/components/ui/button"
import {
  type Environments,
  type Paddle,
  initializePaddle,
} from "@paddle/paddle-js"
import { useTheme } from "next-themes"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function Pricing() {
  const { setTheme, theme } = useTheme()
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

  useEffect(() => {
    if (
      !paddle?.Initialized &&
      process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN &&
      process.env.NEXT_PUBLIC_PADDLE_ENV
    ) {
      initializePaddle({
        token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN,
        environment: process.env.NEXT_PUBLIC_PADDLE_ENV as Environments,
        eventCallback: (event) => {
          if (event.data && event.name) {
            handleCheckoutEvents(event.data)
          }
        },
        checkout: {
          settings: {
            variant: "one-page",
            displayMode: "inline",
            theme: "dark",
            allowLogout: !userEmail,
            frameTarget: "paddle-checkout-frame",
            frameInitialHeight: 450,
            frameStyle:
              "width: 100%; background-color: transparent; border: none",
            successUrl: "/checkout/success",
          },
        },
      }).then(async (paddle) => {
        if (paddle && priceId) {
          setPaddle(paddle)
          paddle.Checkout.open({
            ...(userEmail && { customer: { email: userEmail } }),
            items: [{ priceId: priceId, quantity: 1 }],
          })
        }
      })
    }
  }, [paddle?.Initialized, priceId, userEmail])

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
export function PricingCard() {
  const [isAnnual, setIsAnnual] = useState(true)

  async function handleSubscribe() {
    const res = await fetch("/api/payments/subscribe", {
      method: "POST",
      body: JSON.stringify({
        planId: "pri_01jznbwc0g2e5tap56rmpc847r",
      }),
    })

    const data = await res.json()
    window.location.href = data.checkout_url // redireciona pro checkout do Paddle
  }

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
          <div className="mb-8 flex items-center justify-center gap-4">
            <span
              className={`text-sm ${!isAnnual ? "font-semibold text-foreground" : "text-muted-foreground"}`}
            >
              Monthly
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isAnnual ? "bg-primary" : "bg-muted"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                  isAnnual ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span
              className={`text-sm ${isAnnual ? "font-semibold text-foreground" : "text-muted-foreground"}`}
            >
              Annual
            </span>
            {isAnnual && (
              <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                Save up to 27%
              </span>
            )}
          </div>
        </div>

        <div className="space-y-8 sm:gap-6 lg:grid lg:grid-cols-4 lg:space-y-0 xl:gap-10">
          {/* Shorts Plan */}
          <div className="mx-auto flex max-w-lg flex-col rounded-lg border bg-card p-6 text-center text-card-foreground shadow xl:p-8">
            <h3 className="mb-4 text-2xl font-semibold">Shorts</h3>
            <p className="font-light text-muted-foreground sm:text-lg">
              Perfect for short-form content creators
            </p>
            <div className="my-8 flex items-baseline justify-center">
              <span className="mr-2 text-5xl font-extrabold">
                ${isAnnual ? "12" : "15"}
              </span>
              <span className="text-muted-foreground">/month</span>
            </div>
            {isAnnual && (
              <div className="mb-4 text-sm text-primary">Save 20% annually</div>
            )}
            <ul role="list" className="mb-8 space-y-4 text-left">
              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>
                  <strong>30 shorts scripts</strong> per month
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>AI-powered script generation</span>
              </li>
              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>Research assistant</span>
              </li>
              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>Export in multiple formats</span>
              </li>
            </ul>
            <Button className="w-full">Get started</Button>
          </div>

          {/* Draft Plan */}
          <div className="mx-auto flex max-w-lg flex-col rounded-lg border bg-card p-6 text-center text-card-foreground shadow xl:p-8">
            <h3 className="mb-4 text-2xl font-semibold">Draft</h3>
            <p className="font-light text-muted-foreground sm:text-lg">
              Ideal for active content creators
            </p>
            <div className="my-8 flex items-baseline justify-center">
              <span className="mr-2 text-5xl font-extrabold">
                ${isAnnual ? "22" : "29"}
              </span>
              <span className="text-muted-foreground">/month</span>
            </div>
            {isAnnual && (
              <div className="mb-4 text-sm text-primary">Save 25% annually</div>
            )}
            <ul role="list" className="mb-8 space-y-4 text-left">
              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>
                  <strong>8-10 scripts</strong> per month
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>AI-powered script generation</span>
              </li>

              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>Research assistant</span>
              </li>

              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>Export in multiple formats</span>
              </li>
            </ul>
            <Button className="w-full" onClick={handleSubscribe}>
              Get started
            </Button>
          </div>

          {/* Storyboard Plan */}
          <div className="relative mx-auto flex max-w-lg flex-col rounded-lg border-2 border-primary bg-card p-6 text-center text-card-foreground shadow-lg xl:p-8">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 transform">
              <span className="rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground">
                Most Popular
              </span>
            </div>
            <h3 className="mb-4 text-2xl font-semibold">Storyboard</h3>
            <p className="font-light text-muted-foreground sm:text-lg">
              For growing content teams
            </p>
            <div className="my-8 flex items-baseline justify-center">
              <span className="mr-2 text-5xl font-extrabold">
                ${isAnnual ? "40" : "54"}
              </span>
              <span className="text-muted-foreground">/month</span>
            </div>
            {isAnnual && (
              <div className="mb-4 text-sm text-primary">Save 25% annually</div>
            )}
            <ul role="list" className="mb-8 space-y-4 text-left">
              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>
                  <strong>16-20 scripts</strong> per month
                </span>
              </li>

              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>AI-powered script generation</span>
              </li>

              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>Research assistant</span>
              </li>

              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>Export in multiple formats</span>
              </li>
            </ul>
            <Button className="w-full">Get started</Button>
          </div>

          {/* Showrunner Plan */}
          <div className="mx-auto flex max-w-lg flex-col rounded-lg border bg-card p-6 text-center text-card-foreground shadow xl:p-8">
            <h3 className="mb-4 text-2xl font-semibold">Showrunner</h3>
            <p className="font-light text-muted-foreground sm:text-lg">
              For professional content studios
            </p>
            <div className="my-8 flex items-baseline justify-center">
              <span className="mr-2 text-5xl font-extrabold">
                ${isAnnual ? "80" : "110"}
              </span>
              <span className="text-muted-foreground">/month</span>
            </div>
            {isAnnual && (
              <div className="mb-4 text-sm text-primary">Save 27% annually</div>
            )}
            <ul role="list" className="mb-8 space-y-4 text-left">
              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>
                  <strong>35-40 scripts</strong> per month
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>AI-powered script generation</span>
              </li>

              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>Research assistant</span>
              </li>

              <li className="flex items-center space-x-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-primary"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>Export in multiple formats</span>
              </li>
            </ul>
            <Button className="w-full">Get started</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
