import { scripts } from "@/server/db/schema"
import { type InferInsertModel } from "drizzle-orm"

// Tipo completo inferido do schema
export type Script = InferInsertModel<typeof scripts>

// Tipo específico para o input do createScript
export type CreateScriptInput = Pick<Script, "userId" | "title" | "content">

export type ScriptCategory =
  | "Storytelling"
  | "Educational"
  | "Tutorial"
  | "Review"
  | "News Commentary"
  | "Entertainment"
  | "Interview"
  | "Documentary"
  | "Vlog"
  | "Product Demo"

export type WritingStyle =
  | "Casual"
  | "Engaging"
  | "Humorous"
  | "Authoritative"
  | "Empathetic"
  | "Professional"

export type ScriptQuestion = {
  title: string
  question: string
  suggestions: string[] | null
}
