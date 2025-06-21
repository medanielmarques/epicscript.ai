import { getBaseUrl } from "@/utils/get-base-url"
import Head from "next/head"
import { useRouter } from "next/router"

type MetaTagsProps = {
  description?: string
  image?: string
  type?: string
  url?: string
}

function getTitle(pathname: string) {
  let baseTitle = "Epic Script"

  if (pathname === "/") {
    baseTitle = `${baseTitle} | Research, Write and Record. All in One Place.`
  }

  if (pathname.startsWith("/scripts/folder/")) {
    baseTitle = `${baseTitle} | Folders`
  }

  if (pathname.startsWith("/editor/")) {
    baseTitle = `${baseTitle} | Editor`
  }

  if (process.env.NODE_ENV === "development") {
    return `${baseTitle} (dev)`
  }

  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "preview") {
    return `${baseTitle} (preview)`
  }

  return baseTitle
}

export function MetaTags({
  description = "Research, Write and Record. All in One Place.",
  image = `${getBaseUrl()}/epicscript-og.png`,
  type = "website",
  url,
}: MetaTagsProps) {
  const finalUrl = url ? `${getBaseUrl()}${url}` : getBaseUrl()

  const router = useRouter()
  const pathname = router.pathname

  return (
    <Head>
      <title>{getTitle(pathname)}</title>
      {/* Open Graph */}
      <meta property="og:site_name" content="Epic Script" />
      <meta property="og:title" content={getTitle(pathname)} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={finalUrl} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={getTitle(pathname)} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </Head>
  )
}
