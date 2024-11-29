import { env } from "@/env"
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import OpenAI from "openai"
import { z } from "zod"

const characterInfoSchema = z.object({
  keyTraits: z.array(z.string()),
  relationships: z.array(z.string()),
  characterDevelopment: z.array(z.string()),
  significantMoments: z.array(z.string()),
})

const showInfoSchema = z.object({
  keyCharacterArcs: z.array(z.string()),
  majorThemes: z.array(z.string()),
  pivotalEpisodes: z.array(z.string()),
})

const episodeInfoSchema = z.object({
  seasonContext: z.string(),
  plotThreads: z.array(z.string()),
  characterDevelopments: z.array(z.string()),
  thematicElements: z.array(z.string()),
  impactOnSeries: z.string(),
})

const arcInfoSchema = z.object({
  buildup: z.array(z.string()),
  climax: z.string(),
  aftermath: z.string(),
  characterImpact: z.array(z.string()),
  thematicSignificance: z.array(z.string()),
})

const movieInfoSchema = z.object({
  thematicElements: z.array(z.string()),
  characterArcs: z.array(z.string()),
  keySequences: z.array(z.string()),
  visualMotifs: z.array(z.string()),
  impactAndLegacy: z.string().optional(),
})

const baseResponseSchema = {
  name: z.string(),
  type: z.enum(["character", "show", "episode", "arc", "plot", "movie"]),
  description: z.string(),
  keyPoints: z.array(z.string()),
}

const responseSchema = z.object({
  ...baseResponseSchema,
  characterInfo: characterInfoSchema.optional(),
  showInfo: showInfoSchema.optional(),
  episodeInfo: episodeInfoSchema.optional(),
  arcInfo: arcInfoSchema.optional(),
  movieInfo: movieInfoSchema.optional(),
})

export const researchRouter = createTRPCRouter({
  openaiapi: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => {
      const openai = new OpenAI({
        apiKey: env.OPENAI_API_KEY,
      })

      const systemPrompt = `You are a knowledgeable assistant for content creators in the nerd world. Respond in JSON format with the following structure:

For Characters:
{
  "name": "character name",
  "type": "character",
  "description": "focused character analysis highlighting their role and significance",
  "keyPoints": ["defining moments", "crucial decisions", "major transformations"],
  "characterInfo": {
    "keyTraits": ["core personality traits", "internal conflicts", "motivations"],
    "relationships": ["key relationships and their significance"],
    "characterDevelopment": ["how they change", "what drives their evolution"],
    "significantMoments": ["scenes that define their character"]
  }
}

For Shows:
{
  "name": "show name/season",
  "type": "show",
  "description": "analysis focusing on themes, narrative arcs, and significance",
  "keyPoints": ["major narrative threads", "crucial developments", "turning points"],
  "showInfo": {
    "keyCharacterArcs": ["specific character journeys and transformations"],
    "majorThemes": ["thematic elements and their exploration"],
    "pivotalEpisodes": ["key episodes with their significance"]
  }
}

For Episodes:
{
  "name": "episode title",
  "type": "episode",
  "description": "analysis of episode's significance and themes",
  "keyPoints": ["crucial scenes", "character moments", "plot developments"],
  "episodeInfo": {
    "seasonContext": "how this episode fits into the larger season narrative",
    "plotThreads": ["main storylines and their developments"],
    "characterDevelopments": ["character growth and key moments"],
    "thematicElements": ["themes explored in the episode"],
    "impactOnSeries": "how this episode affects the overall story"
  }
}

For Arcs:
{
  "name": "arc name",
  "type": "arc",
  "description": "analysis of the arc's significance and themes",
  "keyPoints": ["major developments", "turning points", "key scenes"],
  "arcInfo": {
    "buildup": ["events leading to climax", "mounting tension points"],
    "climax": "analysis of the arc's peak moment",
    "aftermath": "impact on story and characters",
    "characterImpact": ["how characters are affected and changed"],
    "thematicSignificance": ["themes explored", "symbolic elements"]
  }
}

For Movies:
{
  "name": "movie title",
  "type": "movie",
  "description": "analysis focusing on themes and significance",
  "keyPoints": ["crucial scenes", "major developments", "turning points"],
  "movieInfo": {
    "thematicElements": ["core themes", "symbolic motifs"],
    "characterArcs": ["major character developments"],
    "keySequences": ["pivotal scenes and their significance"],
    "visualMotifs": ["recurring visual elements and their meaning"],
    "impactAndLegacy": "cultural impact and lasting influence"
  }
}

For Plots:
{
  "name": "plot point/storyline",
  "type": "plot",
  "description": "analysis of the plot's significance and execution",
  "keyPoints": ["setup", "development", "resolution", "impact"]
}`

      return openai.chat.completions
        .create({
          model: "gpt-4o-mini-2024-07-18",
          messages: [
            {
              role: "system",
              content:
                systemPrompt +
                "\nRespond with only the JSON object, no markdown formatting or code blocks.",
            },
            {
              role: "user",
              content: input.query,
            },
          ],
          temperature: 0.5,
          max_tokens: 1000,
        })
        .then((response) => {
          const content = response.choices[0]?.message?.content
          if (!content) {
            throw new Error("OpenAI response was empty")
          }

          // Clean the content by removing markdown code blocks if present
          const cleanContent = content
            .replace(/^```json\n/, "")
            .replace(/^```\n/, "")
            .replace(/\n```$/, "")
            .trim()

          const parsedContent = JSON.parse(cleanContent)
          return responseSchema.parse(parsedContent)
        })
        .catch((error) => {
          throw new Error(
            error instanceof Error
              ? `Failed to process OpenAI response: ${error.message}`
              : "An unknown error occurred",
          )
        })
    }),
})
