import { getAuth } from "@clerk/nextjs/server"
import type { User } from "@clerk/nextjs/server"
import type { GetServerSidePropsContext } from "next"

export const getUserFromContext = async (
  ctx: GetServerSidePropsContext,
): Promise<User | null> => {
  const { userId } = getAuth(ctx.req)

  if (!userId) {
    return null
  }

  return { id: userId } as User
}
