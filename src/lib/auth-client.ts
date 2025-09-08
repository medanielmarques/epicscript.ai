import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
  baseURL: "http://epicscript.localhost:3000",
})
