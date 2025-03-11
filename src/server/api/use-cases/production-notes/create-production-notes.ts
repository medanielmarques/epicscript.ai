import { env } from "@/env"
import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { productionNotes } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"

type ProductionNote = {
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
            visual: {
              "b-roll":
                "Opening shot of a person struggling with a common problem",
              graphics: "Animated title card with channel branding",
              camera: "Medium shot, direct eye contact with camera",
            },
            audio: {
              music: "Upbeat background music, gradually building energy",
              sfx: "Subtle whoosh sound for title animation",
            },
            delivery: {
              tone: "Energetic and relatable, speaking directly to viewer",
              pacing: "Quick and dynamic to hook attention",
              emphasis: "Stress the pain point in first sentence",
            },
            engagement: {
              hooks: "Start with shocking statistic or relatable scenario",
              callouts: "Ask viewer if they've experienced this problem",
            },
          },
        },
        {
          section: "Main Content",
          suggestions: {
            visual: {
              "b-roll": "Screen recording of the solution in action",
              graphics: "Simple bullet points for key takeaways",
              camera: "Mix of talking head and over-the-shoulder shots",
            },
            audio: {
              music:
                "Neutral background track, lower volume during explanations",
              sfx: "Subtle pop sound for bullet point animations",
            },
            delivery: {
              tone: "Clear and instructional, but conversational",
              pacing: "Steady rhythm with pauses after key points",
              emphasis: "Highlight technical terms with slight pause",
            },
            engagement: {
              hooks: "Tease upcoming valuable tip",
              callouts: "Remind viewers to try this at home",
            },
          },
        },
        {
          section: "Conclusion",
          suggestions: {
            visual: {
              "b-roll": "Success montage of solution in action",
              graphics: "Summary checklist animation",
              camera: "Close up for personal connection",
            },
            audio: {
              music: "Triumphant outro music",
              sfx: "Success ding for checklist items",
            },
            delivery: {
              tone: "Encouraging and action-oriented",
              pacing: "Slightly slower, building to call-to-action",
              emphasis: "Stress the main benefit one final time",
            },
            engagement: {
              hooks: "Preview next video topic",
              callouts: "Ask for comments and experiences",
            },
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

Your task is to analyze the provided script and break it down into logical sections (minimum 5, maximum 10 sections). For each section, provide detailed production notes in four main categories:

1. VISUAL Elements:
   a) B-ROLL:
   - Suggest specific, obtainable footage that enhances the narrative
   - Focus on practical shots that editors can source or film
   - Consider visual flow and scene transitions
   - Include suggestions for stock footage or custom shots
   - Consider budget-friendly alternatives

   b) GRAPHICS:
   - Specify text overlays, animations, or illustrations needed
   - Suggest visual aids for complex explanations
   - Include lower thirds, titles, or callouts
   - Consider branding elements and style consistency

   c) CAMERA:
   - Define shot types (close-up, medium, wide)
   - Specify camera movements if needed
   - Suggest framing and composition
   - Consider lighting requirements

2. AUDIO Elements:
   a) MUSIC:
   - Suggest music style and mood
   - Indicate volume levels and transitions
   - Consider emotional impact
   - Note when music should change or fade

   b) SOUND EFFECTS:
   - Suggest specific SFX for transitions or emphasis
   - Include timing for sound cues
   - Consider ambient sound needs
   - Note any specific sound design elements

3. DELIVERY Style:
   a) TONE:
   - Define the appropriate vocal tone
   - Specify emotional undertones
   - Suggest personality elements
   - Consider audience connection

   b) PACING:
   - Mark sections that need faster/slower delivery
   - Indicate natural breathing points
   - Suggest rhythm changes for impact
   - Note transition timing

   c) EMPHASIS:
   - Highlight key phrases or words
   - Suggest vocal modulation points
   - Mark dramatic moments
   - Include gesture suggestions

4. ENGAGEMENT Techniques:
   a) HOOKS:
   - Suggest attention-grabbing moments
   - Include mini-cliffhangers
   - Note preview/teaser opportunities
   - Consider retention strategies

   b) CALLOUTS:
   - Suggest viewer interaction points
   - Include community engagement prompts
   - Note places for cards or end screens
   - Consider call-to-action placement

Common sections to consider (but not limited to):
- Hook/Teaser
- Intro Animation/Branding
- Problem Statement
- Solution Overview
- Step-by-Step Explanation
- Demonstration
- Common Mistakes/Tips
- Real-World Examples
- Summary/Recap
- Call to Action

Guidelines:
- Keep suggestions specific and actionable
- Focus on what adds value to the content
- Consider both solo creators and small teams
- Balance production value with practicality
- Maintain YouTube best practices
- Think about viewer retention and engagement

Return a JSON in this exact format:

{
  "notes": [
    {
      "section": "string (section name)",
      "suggestions": {
        "visual": {
          "b-roll": "string (specific suggestion)",
          "graphics": "string (specific suggestion)",
          "camera": "string (specific suggestion)"
        },
        "audio": {
          "music": "string (specific suggestion)",
          "sfx": "string (specific suggestion)"
        },
        "delivery": {
          "tone": "string (specific suggestion)",
          "pacing": "string (specific suggestion)",
          "emphasis": "string (specific suggestion)"
        },
        "engagement": {
          "hooks": "string (specific suggestion)",
          "callouts": "string (specific suggestion)"
        }
      }
    }
  ]
}

Each suggestion should be immediately actionable by any team member.`,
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
