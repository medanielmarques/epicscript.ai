import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { scriptContext } from "@/server/db/schema"
import { WritingStyle } from "@/types/script"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type GenerateScriptInput = {
  scriptId: string
  questionsAndAnswers: { question: string; answer: string }[]
  writingStyle: WritingStyle
  instructions: string
}

type GenerateScriptResponse = {
  summary: string
  script: {
    title: string
    paragraphs: string[]
  }
}

const mockResponse: GenerateScriptResponse = {
  summary:
    "The user wants to create a video about the importance of exercise for mental health. They want to focus on how regular physical activity can improve mood, reduce stress, and enhance cognitive function. The content should be presented in a casual, friendly tone to make the information more accessible to viewers. The video will include personal experiences and scientific research to support the main points.",
  script: {
    title: "How Exercise Boosts Your Mental Health",
    paragraphs: [
      "Hey there! Today, we're diving into something that's changed my life and could change yours too - the incredible connection between exercise and mental health.",
      "You know that feeling when you're stressed out, and everything seems overwhelming? Well, I've been there too. But I discovered something amazing: just 30 minutes of exercise can turn your whole day around.",
      "Let's talk science for a second. When you exercise, your brain releases these awesome chemicals called endorphins - I like to call them the 'happy hormones.' They're nature's mood boosters, and they're completely free!",
      "But it's not just about the endorphins. Regular exercise helps reduce stress, improves sleep quality, and even boosts your self-confidence. I've experienced this firsthand, and the research backs it up.",
      "Here's what's really cool: you don't need to be a gym rat to get these benefits. A simple walk, a quick yoga session, or even dancing in your living room can make a huge difference.",
      "I want to share a quick personal story. Last year, when I was going through a tough time, I started taking daily walks. It seemed too simple to make a difference, but wow, was I wrong! Within weeks, I noticed I was sleeping better and handling stress like a pro.",
      "The best part? Exercise gives you a sense of accomplishment. Even on days when everything else feels out of control, completing a workout reminds you that you're capable of amazing things.",
      "So, here's my challenge to you: start small. Try just 10 minutes of movement today. Pay attention to how you feel before and after. I bet you'll notice a difference, and that difference could be the beginning of a beautiful journey toward better mental health.",
      "Remember, taking care of your mental health is just as important as physical health, and exercise is a powerful tool that helps with both. Let me know in the comments how exercise has helped your mental well-being!",
      "Thanks for watching, and don't forget to like and subscribe for more content about health, happiness, and living your best life. See you in the next video!",
    ],
  },
}

export async function generateScriptFromAnswers({
  scriptId,
  questionsAndAnswers,
  writingStyle,
  instructions,
}: GenerateScriptInput) {
  if (process.env.NODE_ENV !== "development") {
    await new Promise((resolve) => setTimeout(resolve, 1000))

    await db
      .update(scriptContext)
      .set({ summary: mockResponse.summary })
      .where(eq(scriptContext.scriptId, scriptId))

    return mockResponse.script
  }

  try {
    const prompt = `You are a professional script writer. You will help me write a script for a video based on the following context:

Instructions: ${instructions}

Questions and Answers:
${questionsAndAnswers.map((q) => `${q.question}: ${q.answer}`).join("\n")} 

Writing Style: ${writingStyle}

Please generate a response in JSON format with the following structure:
{
  "summary": "A brief summary of the video's main points and goals",
  "script": {
    "title": "An engaging title for the video",
    "paragraphs": [
      "First paragraph",
      "Second paragraph",
      "etc..."
    ]
  }
}

The script should be well-structured, engaging, and ready for recording. Each paragraph should represent a natural pause in speech.
Make sure to include an introduction that hooks the viewer, a clear main content section that delivers value, and a strong conclusion with a call to action.
The writing style should be ${writingStyle}, and the content should be optimized for spoken delivery.`

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini-2024-07-18",
      messages: [
        {
          role: "system",
          content:
            "You are a content creator and script writer. You will help write scripts for videos. You MUST respond with a valid JSON object following the exact structure provided. Do not include any explanations, markdown formatting, or additional text outside the JSON object.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    })

    const content = response.choices[0]?.message?.content

    if (!content) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to generate script - No content returned from OpenAI",
      })
    }

    try {
      const result = JSON.parse(content) as GenerateScriptResponse

      // Validate the response structure
      if (
        !result.summary ||
        !result.script ||
        !result.script.title ||
        !Array.isArray(result.script.paragraphs)
      ) {
        console.error("Invalid response structure:", result)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate script - Invalid response structure",
        })
      }

      await db
        .update(scriptContext)
        .set({
          summary: result.summary,
          updatedAt: new Date(),
        })
        .where(eq(scriptContext.scriptId, scriptId))

      return result.script
    } catch (parseError) {
      console.error("Failed to parse OpenAI response:", content)
      console.error("Parse error:", parseError)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to generate script - Invalid JSON response",
      })
    }
  } catch (error) {
    console.error("Error in generateScriptFromAnswers:", error)
    throw error
  }
}
