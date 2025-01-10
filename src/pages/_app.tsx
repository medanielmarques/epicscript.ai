import { AuthGuard } from "@/components/auth/auth-guard"
import { ErrorBoundary } from "@/components/error-boundary"
import { ThemeProvider } from "@/components/ui/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import "@/styles/globals.css"
import { api } from "@/utils/api"
import { supabase } from "@/utils/supabase"
import { HighlightInit } from "@highlight-run/next/client"
import { Session, SessionContextProvider } from "@supabase/auth-helpers-react"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { type AppProps } from "next/app"
import { Inter } from "next/font/google"
import Head from "next/head"
import posthog from "posthog-js"
import { PostHogProvider } from "posthog-js/react"

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "700"],
})

const isProduction = process.env.NODE_ENV === "production"
const isE2ETest = Boolean(process.env.NEXT_PUBLIC_IS_E2E_TEST)

const readyToTrackAnalyticsInProd =
  isProduction && !isE2ETest && typeof window !== "undefined"

if (readyToTrackAnalyticsInProd) {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
  })
}

const title =
  process.env.NODE_ENV === "development" ? "EpicScript (dev)" : "EpicScript"

interface CustomAppProps extends AppProps {
  pageProps: {
    initialSession?: unknown
  }
}

const MyApp = ({ Component, pageProps }: CustomAppProps) => {
  return (
    <>
      <Head>
        <title>{title}</title>
      </Head>

      <main className={inter.className}>
        {isProduction && (
          <HighlightInit
            projectId={process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID}
            serviceName="epicscri.pt-client"
            tracingOrigins
            networkRecording={{
              enabled: true,
              recordHeadersAndBody: true,
              urlBlocklist: [],
            }}
          />
        )}

        <PostHogProvider>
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
        </PostHogProvider>
      </main>
      <Toaster />
    </>
  )
}

export default api.withTRPC(MyApp)
