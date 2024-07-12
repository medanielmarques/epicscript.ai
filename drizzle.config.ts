import { env } from "@/env"
import { type Config } from "drizzle-kit"

const isDev = process.env.NODE_ENV === "development"

export default {
  schema: "./src/server/db/schema.ts",
  out: "./migrations",
  dialect: "sqlite",
  ...(isDev
    ? {
        dbCredentials: {
          url: "file:./db.sqlite",
        },
      }
    : {
        driver: "turso",
        dbCredentials: {
          url: env.DATABASE_URL,
          authToken: env.DATABASE_TOKEN,
        },
      }),
  tablesFilter: ["epicscri.pt_*"],
} satisfies Config
