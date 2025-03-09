import { env } from "@/env"
import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { productionNotes } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"

type ProductionNoteItem = {
  moment: string
  suggestion: string
}

type ProductionNote = {
  "b-roll": ProductionNoteItem[]
  pause: ProductionNoteItem[]
  tone: ProductionNoteItem[]
}

export async function createProductionNotes({
  scriptId,
  context,
}: {
  scriptId: string
  context: string
}) {
  if (env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 1000))

    await db.insert(productionNotes).values({
      scriptId,
      content: {
        "b-roll": ["B-roll 1", "B-roll 2", "B-roll 3"],
        pause: ["Pause 1", "Pause 2", "Pause 3"],
        tone: ["Tone 1", "Tone 2", "Tone 3"],
      },
    })

    return
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini-2024-07-18",
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are an expert video production assistant specializing in YouTube and digital content creation.

Provided Script: ${context}.

Your task is to analyze the provided script and generate detailed production notes in three categories:

1. B-ROLL (Supporting Footage):
- Suggest specific, obtainable footage that enhances the narrative
- Focus on practical shots that editors can source or film
- Consider visual flow and scene transitions
- Specify exact moments in the script for each b-roll insertion
- Include suggestions for stock footage, custom shots, or graphics
- Consider budget-friendly alternatives when applicable

2. PAUSE (Pacing & Timing):
- Mark strategic moments for dramatic pauses
- Identify sections that need slower or faster delivery
- Highlight key phrases that need emphasis
- Note natural breathing points
- Suggest pacing changes for emotional impact
- Mark transition points between topics

3. TONE (Voice & Delivery):
- Define the appropriate vocal tone for each section
- Specify emotional undertones and intensity levels
- Mark energy shifts throughout the script
- Provide clear voice direction (e.g., "enthusiastic but professional")
- Note where to modulate voice for emphasis
- Suggest personality and character moments

Guidelines:
- Keep each note actionable and specific
- Use clear, industry-standard terminology
- Focus on practical suggestions that add production value
- Consider the viewer's experience and engagement
- Maintain consistency with YouTube best practices

Return a JSON in this exact format:

"notes": {
  "b-roll": [{ "moment": "string", "suggestion": "string" }],
  "pause": [{ "moment": "string", "suggestion": "string" }],
  "tone": [{ "moment": "string", "suggestion": "string" }]
}

Each note should be self-contained and immediately actionable by any team member.`,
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

  await db.insert(productionNotes).values({
    scriptId,
    content: notes,
  })

  return notes
}
