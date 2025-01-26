import { scripts } from "@/server/db/schema"
import { type InferInsertModel } from "drizzle-orm"

// Tipo completo inferido do schema
export type Script = InferInsertModel<typeof scripts>

// Tipo específico para o input do createScript
export type CreateScriptInput = Pick<Script, "userId" | "title" | "content">

export type ScriptCategory =
  | "storytelling"
  | "educational"
  | "tutorial"
  | "review"
  | "news"
  | "entertainment"
  | "interview"
  | "documentary"
  | "vlog"
  | "product-demo"

export type WritingStyle =
  | "Educational"
  | "Storytelling"
  | "Tutorial"
  | "Conversational"
  | "Entertaining"
  | "Professional"

export type ScriptQuestion = {
  title: string
  question: string
  suggestions: string[] | null
}
