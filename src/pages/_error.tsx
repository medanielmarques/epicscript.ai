import {
  type PageRouterErrorProps,
  pageRouterCustomErrorHandler,
} from "@highlight-run/next/ssr"
import NextError from "next/error"

export default pageRouterCustomErrorHandler(
  {
    projectId: process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID,
    serviceName: "epicscri.pt-server",
    // ...otherHighlightOptions
  },
  /**
   */
  (props: PageRouterErrorProps) => <NextError {...props} />,
)
