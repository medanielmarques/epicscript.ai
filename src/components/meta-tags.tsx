import { getBaseUrl } from "@/utils/get-base-url"
import Head from "next/head"

type MetaTagsProps = {
  title: string
  description?: string
  image?: string
  type?: string
  url?: string
}

export function MetaTags({
  title,
  description = "Write better scripts faster with AI. Epic Script is your AI-powered writing assistant for content creators.",
  image = `${getBaseUrl()}/epicscript-og.png`,
  type = "website",
  url,
}: MetaTagsProps) {
  const finalUrl = url ? `${getBaseUrl()}${url}` : getBaseUrl()

  return (
    <Head>
      <title>{title}</title>

      {/* Open Graph */}
      <meta property="og:site_name" content="Epic Script" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={finalUrl} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </Head>
  )
}
