import { clerkMiddleware } from "@clerk/nextjs/server"
import { NextFetchEvent, NextRequest, NextResponse } from "next/server"

const clerk = clerkMiddleware()

export default function middleware(
  request: NextRequest,
  event: NextFetchEvent,
) {
  const url = request.nextUrl
  const { pathname } = url

  if (pathname.startsWith("/ingest/")) {
    const rewriteUrl = url.clone()
    const hostname = pathname.startsWith("/ingest/static/")
      ? "us-assets.i.posthog.com"
      : "us.i.posthog.com"

    const requestHeaders = new Headers(request.headers)
    requestHeaders.set("host", hostname)

    rewriteUrl.protocol = "https"
    rewriteUrl.hostname = hostname
    rewriteUrl.port = "443"
    rewriteUrl.pathname = rewriteUrl.pathname.replace(/^\/ingest/, "")

    return NextResponse.rewrite(rewriteUrl, { headers: requestHeaders })
  }

  return clerk(request, event)
}

export const config = {
  matcher: [
    // PostHog ingest
    "/ingest/:path*",

    // Clerk.dev
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
}
