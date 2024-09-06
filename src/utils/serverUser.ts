import {
  type User,
  createServerSupabaseClient,
} from "@supabase/auth-helpers-nextjs"
import type { GetServerSidePropsContext } from "next"

export const getUserFromContext = async (
  ctx: GetServerSidePropsContext,
): Promise<User | null> => {
  const supabaseServerClient = createServerSupabaseClient(ctx)

  const {
    data: { user },
  } = await supabaseServerClient.auth.getUser()

  return user
}
