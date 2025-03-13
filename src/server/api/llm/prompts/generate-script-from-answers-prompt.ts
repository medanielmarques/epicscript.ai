import { WritingStyle } from "@/types/script"

export function generateScriptFromAnswersPrompt({
  questionsAndAnswers,
  writingStyle,
  instructions,
}: {
  questionsAndAnswers: { question: string; answer: string }[]
  writingStyle: WritingStyle
  instructions: string
}) {
  return `You are a professional script writer. You will help me write a script for a video based on the following context:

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
}
