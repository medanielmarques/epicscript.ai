import * as Sentry from "@sentry/nextjs"

type SentryContext = Record<string, unknown>

export function useSentry() {
  const captureError = (error: Error, context?: SentryContext) => {
    Sentry.captureException(error, {
      extra: context,
    })
  }

  const addBreadcrumb = (message: string, category?: string) => {
    Sentry.addBreadcrumb({
      message,
      category,
      level: "info",
    })
  }

  return {
    captureError,
    addBreadcrumb,
  }
}
