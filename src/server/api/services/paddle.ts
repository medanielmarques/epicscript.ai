import { env } from "@/env"
import {
  Environment,
  LogLevel,
  Paddle,
  PaddleOptions,
} from "@paddle/paddle-node-sdk"

export function getPaddleInstance() {
  const paddleOptions: PaddleOptions = {
    environment:
      (env.NEXT_PUBLIC_PADDLE_ENV as Environment) ?? Environment.sandbox,
    logLevel: LogLevel.error,
  }

  return new Paddle(env.PADDLE_API_KEY!, paddleOptions)
}
