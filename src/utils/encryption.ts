import { env } from "@/env"
import crypto from "crypto"

const ENCRYPTION_KEY = Buffer.from(env.ENCRYPTION_KEY, "utf8").slice(0, 32)
const ALGORITHM = "aes-256-gcm"
const AUTH_TAG_LENGTH = 16

export function encrypt(text: string): string {
  // Generate a random 12-byte nonce (96 bits is recommended for GCM)
  const nonce = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, nonce)

  let encrypted = cipher.update(text, "utf8", "hex")
  encrypted += cipher.final("hex")

  // Get the authentication tag
  const authTag = cipher.getAuthTag()

  // Return nonce:authTag:encryptedData
  return `${nonce.toString("hex")}:${authTag.toString("hex")}:${encrypted}`
}

export function decrypt(encryptedText: string): string {
  try {
    const [nonceHex, authTagHex, encrypted] = encryptedText.split(":")

    if (!nonceHex || !authTagHex || !encrypted) {
      throw new Error("Invalid encrypted text format")
    }

    const nonce = Buffer.from(nonceHex, "hex")
    const authTag = Buffer.from(authTagHex, "hex")

    if (nonce.length !== 12) {
      throw new Error("Invalid nonce length")
    }
    if (authTag.length !== AUTH_TAG_LENGTH) {
      throw new Error("Invalid auth tag length")
    }

    const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, nonce)
    decipher.setAuthTag(authTag)

    let decrypted = decipher.update(encrypted, "hex", "utf8")
    decrypted += decipher.final("utf8")

    return decrypted
  } catch (error) {
    console.error("Decryption error:", error)
    throw new Error("Failed to decrypt data")
  }
}
