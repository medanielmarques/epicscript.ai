import { scripts } from "@/server/db/schema"
import { type InferInsertModel } from "drizzle-orm"

// Tipo completo inferido do schema
export type Script = InferInsertModel<typeof scripts>

// Tipo específico para o input do saveScript
export type SaveScriptInput = Pick<Script, "userId" | "title" | "content">
