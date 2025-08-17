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
  step: "research-facts" | "research-examples" | "research-patterns",
  userInput: { topic: string; format: string },
) {
  const commonRules = getPrompt("research-common-rules")
  const stepPrompt = getPrompt(step)

  const mustache = Mustache.render(stepPrompt, userInput, { commonRules })
  const prompt = dedent(mustache)

  return prompt
}

export function getResearchFactsPrompt(userInput: {
  topic: string
  format: string
}) {
  const facts = getResearchStep("research-facts", userInput)
  return facts
}

export function getResearchExamplesPrompt(userInput: {
  topic: string
  format: string
}) {
  const examples = getResearchStep("research-examples", userInput)
  return examples
}

export function getResearchPatternsPrompt(userInput: {
  topic: string
  format: string
}) {
  const patterns = getResearchStep("research-patterns", userInput)
  return patterns
}
