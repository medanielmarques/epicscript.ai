export const SCRIPT_TAGS = [
  // Content Type
  "tutorial",
  "review",
  "vlog",
  "documentary",
  "interview",
  "educational",
  "entertainment",

  // Production Stage
  "needs-research",
  "needs-editing",
  "needs-recording",
  "needs-thumbnail",

  // Series Related
  "series",
  "standalone",
  "collaboration",
  "special",

  // Content Length
  "short-form",
  "long-form",

  // Platform
  "youtube",
  "tiktok",
  "instagram",
  "podcast",

  // Content Category
  "tech",
  "lifestyle",
  "gaming",
  "business",
  "science",
  "art",
  "music",

  // Priority
  "urgent",
  "backlog",
  "scheduled",
] as const

export type ScriptTag = (typeof SCRIPT_TAGS)[number]
