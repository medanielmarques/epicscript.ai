import { env } from "@/env"
import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { productionNotes } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"

type ProductionNote = {
  section: string
  suggestions: {
    "b-roll": string
    pause: string
    tone: string
  }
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
      content: [
        {
          section: "Introduction",
          suggestions: {
            "b-roll": "Opening shot of the city skyline",
            pause: "Dramatic pause after the hook",
            tone: "Energetic and welcoming",
          },
        },
        {
          section: "Main Content",
          suggestions: {
            "b-roll": "Relevant footage showing the topic",
            pause: "Natural breaks between key points",
            tone: "Clear and informative",
          },
        },
        {
          section: "Conclusion",
          suggestions: {
            "b-roll": "Closing montage summarizing key points",
            pause: "Final reflective pause",
            tone: "Warm and encouraging",
          },
        },
      ],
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

Provided Script: ${context}

Your task is to analyze the provided script and break it down into logical sections (minimum 5, maximum 10 sections). For each section, provide detailed production notes in three categories:

1. B-ROLL (Supporting Footage):
- Suggest specific, obtainable footage that enhances the narrative
- Focus on practical shots that editors can source or film
- Consider visual flow and scene transitions
- Include suggestions for stock footage, custom shots, or graphics
- Consider budget-friendly alternatives when applicable

2. PAUSE (Pacing & Timing):
- Mark strategic moments for dramatic pauses
- Identify sections that need slower or faster delivery
- Highlight key phrases that need emphasis
- Note natural breathing points
- Suggest pacing changes for emotional impact

3. TONE (Voice & Delivery):
- Define the appropriate vocal tone for each section
- Specify emotional undertones and intensity levels
- Mark energy shifts throughout the script
- Provide clear voice direction (e.g., "enthusiastic but professional")
- Note where to modulate voice for emphasis

Common sections to consider (but not limited to):
- Introduction/Hook
- Context/Background
- Main Points (can be multiple sections)
- Examples/Case Studies
- Technical Explanations
- Practical Applications
- Counterarguments/Challenges
- Solutions/Recommendations
- Call to Action
- Conclusion

Guidelines:
- Keep each note actionable and specific
- Use clear, industry-standard terminology
- Focus on practical suggestions that add production value
- Consider the viewer's experience and engagement
- Maintain consistency with YouTube best practices

Return a JSON in this exact format:

{
  "notes": [
    {
      "section": "string (section name)",
      "suggestions": {
        "b-roll": "string (specific b-roll suggestion)",
        "pause": "string (specific pause suggestion)",
        "tone": "string (specific tone suggestion)"
      }
    }
  ]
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
