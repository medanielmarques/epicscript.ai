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
  id: string
  scriptId: string
  order: string
  title: string
  question: string
  answer?: string | null
  suggestions: string[] | null
  createdAt: Date
  updatedAt: Date | null
}
