import {
  AnalysisType,
  EnhancementType,
  SimplificationStyle,
} from "@/server/api/routers/ai"

type AskAIMockParams = {
  prompt?: string
  text?: string
  type?: keyof typeof EnhancementType
  style?: keyof typeof SimplificationStyle
  analysisType?: keyof typeof AnalysisType
  userId: string
}

export const MOCK_RESPONSES = {
  SUMMARIZE:
    "When it first hit Netflix, many thought it was just another teen drama, util it redefined digital storytelling.",
  // "This is a summarized version of your text, highlighting the key points in a concise manner.",
  SIMPLIFY: {
    FUNNY: "Here's your text in a more casual and funny way!",
    CASUAL: "Here's your text in a more casual and friendly way!",
    BOLD: "Here's your text in a more bold and direct way!",
    PERSUASIVE: "Here's your text in a more persuasive and compelling way!",
    EARNEST: "Here's your text in a more earnest and sincere way!",
  },
  MAKE_LONGER:
    "This is an expanded version of your text with additional details, examples, and elaboration on the main points. It includes more context and supporting information to make the content more comprehensive.",
  ANALYZE: {
    MORE_DEPTH:
      "Here's a detailed analysis of your text, exploring various aspects and implications...",
    OPPOSING_ARGUMENT:
      "Here's a well-reasoned counter-argument to your text, presenting alternative viewpoints...",
  },
}

export const askAIMock = async ({
  prompt,
  text,
  type,
  style,
  analysisType,
}: AskAIMockParams): Promise<string> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  if (prompt) {
    return "This is a custom response to your prompt. I'm here to help you with your writing!"
  }

  if (!type || !text) {
    throw new Error("Invalid prompt")
  }

  switch (type) {
    case "SUMMARIZE":
      return MOCK_RESPONSES.SUMMARIZE
    case "SIMPLIFY":
      return style
        ? MOCK_RESPONSES.SIMPLIFY[style]
        : "Here's your simplified text!"
    case "MAKE_LONGER":
      return MOCK_RESPONSES.MAKE_LONGER
    case "ANALYZE":
      if (!analysisType) return "Here's a general analysis of your text."
      return MOCK_RESPONSES.ANALYZE[analysisType]
    default:
      return "Couldn't generate a response"
  }
}
