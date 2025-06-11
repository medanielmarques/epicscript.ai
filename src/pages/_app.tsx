import { AuthGuard } from "@/components/auth/auth-guard"
import { ErrorBoundary } from "@/components/error-boundary"
import { MetaTags } from "@/components/meta-tags"
import { ThemeProvider } from "@/components/ui/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import "@/styles/globals.css"
import { api } from "@/utils/api"
import { supabase } from "@/utils/supabase"
import { Session, SessionContextProvider } from "@supabase/auth-helpers-react"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { GeistMono } from "geist/font/mono"
import { type AppProps } from "next/app"
import Head from "next/head"
import { useRouter } from "next/router"
import posthog from "posthog-js"
import { PostHogProvider } from "posthog-js/react"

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

function getTitle(pathname: string) {
  let baseTitle = "Epic Script"

  if (pathname.startsWith("/scripts/folder/")) {
    baseTitle = `${baseTitle} - Folders`
  }

  if (pathname.startsWith("/editor/")) {
    baseTitle = `${baseTitle} - Editor`
  }

  if (process.env.NODE_ENV === "development") {
    return `${baseTitle} (dev)`
  }

  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "preview") {
    return `${baseTitle} (preview)`
  }

  return baseTitle
}

interface CustomAppProps extends AppProps {
  pageProps: {
    initialSession?: unknown
  }
}

const MyApp = ({ Component, pageProps, router }: CustomAppProps) => {
  return (
    <>
      <MetaTags title={getTitle(router.pathname)} url={router.asPath} />

      <main className={GeistMono.className}>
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
