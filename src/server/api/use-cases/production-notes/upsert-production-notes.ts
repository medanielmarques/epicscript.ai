import { env } from "@/env"
import { openai } from "@/server/api/llm/openai"
import { productionNotesPrompt } from "@/server/api/llm/prompts/production-notes-prompt"
import {
  productionNotesMock,
  productionNotesMockWithUpdatedSection,
} from "@/server/api/mocks/production-notes-mock"
import { db } from "@/server/db"
import { productionNotes } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

export type ProductionNote = {
  section: string
  suggestions: {
    visual: {
      "b-roll": string
      graphics: string
      camera: string
    }
    audio: {
      music: string
      sfx: string
    }
    delivery: {
      tone: string
      pacing: string
      emphasis: string
    }
    engagement: {
      hooks: string
      callouts: string
    }
  }
}

export async function upsertProductionNotes({
  scriptId,
  script,
}: {
  scriptId: string
  script: string
}) {
  if (env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 1000))

    await db
      .insert(productionNotes)
      .values({
        scriptId,
        content: productionNotesMock,
      })
      .onConflictDoUpdate({
        target: [productionNotes.scriptId],
        set: { content: productionNotesMockWithUpdatedSection },
      })

    return
  }

  const previousNotes = await db.query.productionNotes.findFirst({
    where: eq(productionNotes.scriptId, scriptId),
  })

  const completion = await openai.chat.completions.create({
    model: "gpt-4.1-nano-2025-04-14",
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: productionNotesPrompt({
          script,
          previousNotes: previousNotes?.content as ProductionNote[],
          shouldUpdate: !!previousNotes,
        }),
      },
    ],
  })

  const response = completion.choices[0]?.message?.content

  if (!response)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to generate production notes",
    })

  const { notes } = JSON.parse(response) as { notes: ProductionNote[] }

  await db
    .insert(productionNotes)
    .values({
      scriptId,
      content: notes,
    })
    .onConflictDoUpdate({
      target: [productionNotes.scriptId],
      set: { content: notes },
    })

  return notes
}
