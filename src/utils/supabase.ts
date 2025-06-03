import { createPagesBrowserClient } from "@supabase/auth-helpers-nextjs"

export const supabase = createPagesBrowserClient()

export async function signInWithMagicLink(email: string) {
  const redirectUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/scripts/folder/home`

  await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: redirectUrl,
    },
  })
}

function getBaseUrl() {
  let url =
    process?.env?.NEXT_PUBLIC_BASE_URL ??
    process?.env?.NEXT_PUBLIC_VERCEL_BRANCH_URL
  url = url?.startsWith("http") ? url : `https://${url}`
  url = url?.endsWith("/") ? url : `${url}/`
  return url
}

export async function signInWithDiscord() {
  await supabase.auth.signInWithOAuth({
    provider: "discord",
    options: {
      redirectTo: getBaseUrl() + "/scripts/folder/home",
    },
  })
}

export async function signOut() {
  await supabase.auth.signOut()
}

export async function getUserAvatar() {
  const { data } = await supabase.auth.getSession()
  return data.session?.user.user_metadata.avatar_url as string
}
