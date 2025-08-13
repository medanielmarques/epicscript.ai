import dedent from "dedent"
import { readFileSync } from "fs"
import Mustache from "mustache"
import path from "path"

function getPrompt(prompt: string) {
  return readFileSync(
    path.join(
      process.cwd(),
      `src/server/api/llm/prompts/script/research/${prompt}.md`,
    ),
    "utf8",
  )
}

function getResearchStep(
  step: "facts" | "examples" | "patterns",
  userInput: { topic: string; format: string },
) {
  const commonRules = getPrompt("research-common-rules")
  const stepPrompt = getPrompt(step)

  const mustache = Mustache.render(stepPrompt, userInput, commonRules)
  const prompt = dedent(mustache)

  return prompt
}

export function getResearchFacts(userInput: { topic: string; format: string }) {
  const facts = getResearchStep("facts", userInput)
  return facts
}

export function getResearchExamples(userInput: {
  topic: string
  format: string
}) {
  const examples = getResearchStep("examples", userInput)
  return examples
}

export function getResearchPatterns(userInput: {
  topic: string
  format: string
}) {
  const patterns = getResearchStep("patterns", userInput)
  return patterns
}
