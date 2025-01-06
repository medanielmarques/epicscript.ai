import * as Sentry from "@sentry/nextjs"
import type { NextPageContext } from "next"
import Error from "next/error"

type CustomErrorProps = {
  statusCode?: number
}

function CustomErrorComponent({ statusCode }: CustomErrorProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="mb-4 text-4xl font-bold">
        {statusCode ? `Error ${statusCode}` : "An error occurred"}
      </h1>
      <p className="text-muted-foreground">
        {statusCode === 404
          ? "The page you are looking for does not exist."
          : "Something went wrong. Please try again later."}
      </p>
    </div>
  )
}

CustomErrorComponent.getInitialProps = async (contextData: NextPageContext) => {
  await Sentry.captureUnderscoreErrorException(contextData)
  return Error.getInitialProps(contextData)
}

export default CustomErrorComponent
