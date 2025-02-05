import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

export const env = createEnv({
  server: {
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    DATABASE_URL: z.string(),
    DATABASE_TOKEN: z.string().optional(),

    RESEND_API_KEY: z.string(),

    OPENAI_API_KEY: z.string(),

    ENCRYPTION_KEY: z.string(),

    DISCORD_WEBHOOK_URL_WAITLIST: z.string(),

    SUPABASE_SERVICE_ROLE_KEY: z.string(),

    IS_E2E_TEST: z.preprocess(
      (str) => str === "true",
      z.boolean().default(false),
    ),
  },

  client: {
    NEXT_PUBLIC_POSTHOG_KEY: z.string(),
    NEXT_PUBLIC_POSTHOG_HOST: z.string(),

    NEXT_PUBLIC_SUPABASE_URL: z.string(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string(),

    NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID: z.string(),

    NEXT_PUBLIC_IS_E2E_TEST: z.preprocess(
      (str) => str === "true",
      z.boolean().default(false),
    ),
  },

  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    DATABASE_TOKEN: process.env.DATABASE_TOKEN,

    RESEND_API_KEY: process.env.RESEND_API_KEY,

    OPENAI_API_KEY: process.env.OPENAI_API_KEY,

    ENCRYPTION_KEY: process.env.ENCRYPTION_KEY,

    DISCORD_WEBHOOK_URL_WAITLIST: process.env.DISCORD_WEBHOOK_URL_WAITLIST,

    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,

    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,

    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,

    NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID:
      process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID,

    IS_E2E_TEST: process.env.IS_E2E_TEST,
    NEXT_PUBLIC_IS_E2E_TEST: process.env.NEXT_PUBLIC_IS_E2E_TEST,
  },

  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
})
