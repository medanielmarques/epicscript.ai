import { env } from "@/env"
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import OpenAI from "openai"
import { z } from "zod"

// Individual type schemas
const characterInfoSchema = z.object({
  aliases: z.array(z.string()),
  affiliations: z.array(z.string()),
  firstAppearance: z.string(),
})

const showInfoSchema = z.object({
  genres: z.array(z.string()),
  runtime: z.string(),
  totalSeasons: z.number(),
  status: z.string(),
})

const episodeInfoSchema = z.object({
  seasonNumber: z.number(),
  episodeNumber: z.number(),
  airDate: z.string(),
  previousEpisode: z.string().optional(),
  nextEpisode: z.string().optional(),
})

const arcInfoSchema = z.object({
  timeline: z.string(),
  relatedArcs: z.array(z.string()),
  significance: z.string(),
})

// Add new movie schema
const movieInfoSchema = z.object({
  genres: z.array(z.string()),
  runtime: z.string(),
  releaseDate: z.string(),
  director: z.string(),
  boxOffice: z.string().optional(),
  relatedMovies: z.array(z.string()).optional(),
})

// Base schema for common fields
const baseResponseSchema = {
  name: z.string(),
  type: z.enum(["character", "show", "episode", "arc", "plot", "movie"]),
  description: z.string(),
  keyPoints: z.array(z.string()),
}

// Combined response schema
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
  "description": "brief description",
  "keyPoints": ["key developments", "important traits"],
  "characterInfo": {
    "aliases": ["alias1", "alias2"],
    "affiliations": ["group1", "group2"],
    "firstAppearance": "show/episode/chapter"
  }
}

For Shows:
{
  "name": "show name",
  "type": "show",
  "description": "brief overview",
  "keyPoints": ["major themes", "notable aspects"],
  "showInfo": {
    "genres": ["genre1", "genre2"],
    "runtime": "XX minutes",
    "totalSeasons": X,
    "status": "Ongoing/Completed"
  }
}

For Episodes:
{
  "name": "episode title",
  "type": "episode",
  "description": "episode summary",
  "keyPoints": ["key events", "important moments"],
  "episodeInfo": {
    "seasonNumber": X,
    "episodeNumber": X,
    "airDate": "YYYY-MM-DD",
    "previousEpisode": "previous title",
    "nextEpisode": "next title"
  }
}

For Arcs:
{
  "name": "arc name",
  "type": "arc",
  "description": "arc overview",
  "keyPoints": ["major events", "key developments"],
  "arcInfo": {
    "timeline": "when it takes place",
    "relatedArcs": ["related arc names"],
    "significance": "impact on overall story"
  }
}

For Plots:
{
  "name": "plot point/storyline",
  "type": "plot",
  "description": "plot summary",
  "keyPoints": ["major developments", "key revelations"]
}

For Movies:
{
  "name": "movie title",
  "type": "movie",
  "description": "movie overview",
  "keyPoints": ["major plot points", "notable aspects"],
  "movieInfo": {
    "genres": ["genre1", "genre2"],
    "runtime": "XXX minutes",
    "releaseDate": "YYYY-MM-DD",
    "director": "director name",
    "boxOffice": "$XXX million",
    "relatedMovies": ["related movie titles"]
  }
}`

      try {
        const response = await openai.chat.completions.create({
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
          max_tokens: 500,
        })

        const content = response.choices[0]?.message?.content

        if (!content) {
          console.error("OpenAI response was empty", response)
          throw new Error("OpenAI response was empty")
        }

        try {
          // Clean the content by removing markdown code blocks if present
          const cleanContent = content
            .replace(/^```json\n/, "") // Remove opening ```json
            .replace(/^```\n/, "") // Remove opening ``` (if no language specified)
            .replace(/\n```$/, "") // Remove closing ```
            .trim() // Remove any extra whitespace

          console.log("Raw content:", content)
          console.log("Cleaned content:", cleanContent)

          const parsedContent = JSON.parse(cleanContent)
          console.log("Parsed OpenAI response:", parsedContent)

          return responseSchema.parse(parsedContent)
        } catch (parseError) {
          console.error("JSON Parse Error:", parseError)
          console.error("Raw content:", content)
          throw new Error(
            `Failed to parse OpenAI response: ${parseError.message}`,
          )
        }
      } catch (openaiError) {
        console.error("OpenAI API Error:", openaiError)
        if (openaiError instanceof Error) {
          throw new Error(`OpenAI API error: ${openaiError.message}`)
        }
        throw openaiError
      }
    }),
})
