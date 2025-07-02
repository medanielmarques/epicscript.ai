import { db } from "@/server/db"
import { creditLedger } from "@/server/db/schema"
import { eq, sql } from "drizzle-orm"

export async function generateScript({ userId }: { userId: string }) {
  const credits = await db
    .select({
      userId: creditLedger.userId,
      balance: sql<number>`COALESCE(SUM(${creditLedger.delta}), 0)`.as(
        "balance",
      ),
    })
    .from(creditLedger)
    .where(eq(creditLedger.userId, userId))
    .groupBy(creditLedger.userId)

  console.log(credits)

  // Steps
  // 1. Faz pré-check de saldo
  // 2. Cria job com status=running
  // 3. Chama API do Anthropic
  // 4. Ao concluir → atualiza job e insere linha de débito (-1) no ledger
}
