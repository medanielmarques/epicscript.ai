import { Head, Html, Main, NextScript } from "next/document"

export default function Document() {
  const title =
    process.env.NODE_ENV === "development" ? "EpicScript (dev)" : "EpicScript"

  return (
    <Html lang="en">
      <Head>
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✍️</text></svg>"
        />
        <title>{title}</title>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
