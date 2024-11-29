import { env } from "@/env"
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import OpenAI from "openai"
import { z } from "zod"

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

const movieInfoSchema = z.object({
  genres: z.array(z.string()),
  runtime: z.string(),
  releaseDate: z.string(),
  director: z.string(),
  boxOffice: z.string().optional(),
  relatedMovies: z.array(z.string()).optional(),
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
