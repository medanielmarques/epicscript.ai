import { z } from "zod"

export const characterInfoSchema = z.object({
  keyTraits: z.array(z.string()),
  relationships: z.array(z.string()),
  characterDevelopment: z.array(z.string()),
  significantMoments: z.array(z.string()),
})

export const showInfoSchema = z.object({
  keyCharacterArcs: z.array(z.string()),
  majorThemes: z.array(z.string()),
  pivotalEpisodes: z.array(z.string()),
})

export const episodeInfoSchema = z.object({
  seasonContext: z.string(),
  plotThreads: z.array(z.string()),
  characterDevelopments: z.array(z.string()),
  thematicElements: z.array(z.string()),
  impactOnSeries: z.string(),
})

export const arcInfoSchema = z.object({
  buildup: z.array(z.string()),
  climax: z.string(),
  aftermath: z.string(),
  characterImpact: z.array(z.string()),
  thematicSignificance: z.array(z.string()),
})

export const movieInfoSchema = z.object({
  thematicElements: z.array(z.string()),
  characterArcs: z.array(z.string()),
  keySequences: z.array(z.string()),
  visualMotifs: z.array(z.string()),
  impactAndLegacy: z.string().optional(),
})

export const baseScriptResponseSchema = {
  name: z.string(),
  type: z.enum(["character", "show", "episode", "arc", "plot", "movie"]),
  description: z.string(),
  keyPoints: z.array(z.string()),
}

export const scriptResponseSchema = z.object({
  ...baseScriptResponseSchema,
  characterInfo: characterInfoSchema.optional(),
  showInfo: showInfoSchema.optional(),
  episodeInfo: episodeInfoSchema.optional(),
  arcInfo: arcInfoSchema.optional(),
  movieInfo: movieInfoSchema.optional(),
})

export type ResearchResponse = z.infer<typeof scriptResponseSchema>
