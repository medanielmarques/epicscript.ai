import { AuthGuard } from "@/components/auth/auth-guard"
import { ErrorBoundary } from "@/components/error-boundary"
import { ThemeProvider } from "@/components/ui/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import "@/styles/globals.css"
import { api } from "@/utils/api"
import { supabase } from "@/utils/supabase"
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs"
import { Session, SessionContextProvider } from "@supabase/auth-helpers-react"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { GeistMono } from "geist/font/mono"
import { type AppProps } from "next/app"
import posthog from "posthog-js"
import { PostHogProvider } from "posthog-js/react"

const isProduction = process.env.NODE_ENV === "production"

const readyToTrackAnalyticsInProd =
  isProduction && typeof window !== "undefined"

if (readyToTrackAnalyticsInProd) {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
  })
}

interface CustomAppProps extends AppProps {
  pageProps: {
    initialSession?: unknown
  }
}

const MyApp = ({ Component, pageProps, router }: CustomAppProps) => {
  return (
    <>
      <main className={GeistMono.className}>
        <PostHogProvider>
          <ClerkProvider>
            <SessionContextProvider
              initialSession={pageProps.initialSession as Session | null}
              supabaseClient={supabase}
            >
              <ErrorBoundary>
                <AuthGuard>
                  <ThemeProvider attribute="class" defaultTheme="system">
                    <Component {...pageProps} />
                    <Analytics />
                    <SpeedInsights />
                  </ThemeProvider>
                </AuthGuard>
              </ErrorBoundary>
            </SessionContextProvider>

            <SignedOut>
              <SignInButton />
              <SignUpButton>
                <button className="h-10 cursor-pointer rounded-full bg-[#6c47ff] px-4 text-sm font-medium text-white sm:h-12 sm:px-5 sm:text-base">
                  Sign Up
                </button>
              </SignUpButton>
            </SignedOut>
          </ClerkProvider>
        </PostHogProvider>
      </main>
      <Toaster />
    </>
  )
}

export default api.withTRPC(MyApp)
