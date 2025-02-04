import { createPagesBrowserClient } from "@supabase/auth-helpers-nextjs"

export const supabase = createPagesBrowserClient()

function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "preview") {
    return `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
  }

  return process.env.NEXT_PUBLIC_BASE_URL || `https://${process.env.VERCEL_URL}`
}

// Does this also create the user if they don't exist?
// Criar pasta raiz ao criar usuário
// const rootFolder = await db.insert(folders).values({
//   id: nanoid(),
//   name: "Root",
//   userId: user.id,
//   parentId: null
// })

// await db.update(users)
//   .set({ rootFolderId: rootFolder.id })
//   .where(eq(users.id, user.id))
export async function signInWithMagicLink(email: string) {
  const baseUrl = getBaseUrl()

  await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: baseUrl,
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
