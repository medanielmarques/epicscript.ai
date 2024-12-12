import { z } from "zod"

export const scriptResponseSchema = z.object({
  context: z.object({
    topic: z.string(),
    type: z.string(),
    confidence: z.enum(["high", "medium", "low"]),
  }),
  essentials: z.object({
    keyPoints: z.array(z.string()),
    quickFacts: z.array(
      z.object({
        fact: z.string(),
        source: z.string(),
        confidence: z.enum(["high", "medium", "low"]),
      }),
    ),
  }),
  research: z.object({
    suggestions: z.array(
      z.object({
        topic: z.string(),
        keywords: z.array(z.string()),
        priority: z.enum(["high", "medium", "low"]),
      }),
    ),
    sources: z.array(
      z.object({
        type: z.string(),
        title: z.string(),
        relevance: z.string(),
      }),
    ),
  }),
  insights: z.object({
    angles: z.array(z.string()),
    visualIdeas: z.array(z.string()),
    context: z.object({
      historical: z.string().optional(),
      cultural: z.string().optional(),
    }),
  }),
})

export type ResearchResponse = z.infer<typeof scriptResponseSchema>
