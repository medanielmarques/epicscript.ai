import { anthropic } from "@/server/api/llm/anthropic-client"
import { db } from "@/server/db"
import { creditLedger, jobs, scripts } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq, sql } from "drizzle-orm"

export async function generateScript({
  userId,
  scriptId,
}: {
  userId: string
  scriptId: string
}) {
  const [credits] = await db
    .select({
      balance: sql<number>`COALESCE(SUM(${creditLedger.delta}), 0)::integer`.as(
        "balance",
      ),
    })
    .from(creditLedger)
    .where(eq(creditLedger.userId, userId))
    .groupBy(creditLedger.userId)

  const balance = credits?.balance ?? 0

  if (balance < 1) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Insufficient credits",
    })
  }

  console.log("balance -> ", balance)

  const [job] = await db
    .insert(jobs)
    .values({
      userId,
      creditsCharged: 1,
      status: "running",
    })
    .returning({ id: jobs.id })

  if (!job) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to create job",
    })
  }

  console.log("running job -> ", job.id)

  const script = await anthropic.messages.create({
    model: "claude-4-sonnet-20250514",
    messages: [{ role: "user", content: "Hi" }],
    temperature: 0.7,
    max_tokens: 1,
  })

  console.log("script -> ", script)

  await db
    .update(scripts)
    .set({
      content: script.content,
    })
    .where(eq(scripts.id, scriptId))

  await db
    .update(jobs)
    .set({
      status: "succeeded",
      promptTokens: script.usage.input_tokens,
      completionTokens: script.usage.output_tokens,
    })
    .where(eq(jobs.id, job.id))

  await db.insert(creditLedger).values({
    userId,
    delta: -1,
    reason: "script_generation",
    relatedJobId: job.id,
  })

  // Steps
  // 1. Faz pré-check de saldo ✅
  // 2. Cria job com status=running ✅
  // 3. Chama API do Anthropic ✅
  // 4. Ao concluir → atualiza job e insere linha de débito (-1) no ledger ✅
}
