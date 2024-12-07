import { env } from "@/env"
import crypto from "crypto"

// A chave precisa ter exatamente 32 bytes (256 bits)
const ENCRYPTION_KEY = Buffer.from(env.ENCRYPTION_KEY, "utf8").slice(0, 32)

const ALGORITHM = "aes-256-cbc"

export function encrypt(text: string): string {
  // Gera um IV de 16 bytes
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv)

  let encrypted = cipher.update(text, "utf8", "hex")
  encrypted += cipher.final("hex")

  // Retorna IV e texto criptografado concatenados
  return `${iv.toString("hex")}:${encrypted}`
}

export function decrypt(encryptedText: string): string {
  try {
    const [ivHex, encrypted] = encryptedText.split(":")

    if (!ivHex || !encrypted) {
      throw new Error("Invalid encrypted text format")
    }

    const iv = Buffer.from(ivHex, "hex")
    if (iv.length !== 16) {
      throw new Error("Invalid IV length")
    }

    const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv)

    let decrypted = decipher.update(encrypted, "hex", "utf8")
    decrypted += decipher.final("utf8")

    return decrypted
  } catch (error) {
    console.error("Decryption error:", error)
    throw new Error("Failed to decrypt data")
  }
}
