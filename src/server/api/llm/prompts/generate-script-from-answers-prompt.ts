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
  return `You are a professional script writer specialized in creating highly engaging digital content. Your task is to write a script for a video based on the provided context. Please adhere to the guidelines and structure outlined below:

Creator's Instructions: ${instructions}

Questions and Answers:
${questionsAndAnswers.map((q) => `${q.question}: ${q.answer}`).join("\n")} 

Writing Style: ${writingStyle}

FUNDAMENTAL PRINCIPLES TO APPLY:
1. The most important principle is "Expectation vs. Reality" - content must EXCEED the expectations created by the title and introduction, never disappoint.
2. Maintain a pattern of increasing value throughout the script - start strong, but not with your best point.
3. Use a rhythm that alternates between macro and micro vision to maintain engagement.
4. Each point should have context (what), application (how), and framing (why it matters).

SCRIPT STRUCTURE TO FOLLOW:
- INTRODUCTION (4 parts):
  * Immediate context about the subject
  * Establish the common/current belief
  * Present a contrary/different perspective
  * Prove credibility + present the video plan
  
- CONTENT BODY:
  * Start with the second-best point (not the best)
  * For each point include: context, application, and why it matters
  * Use "re-hooking" between points (small hooks to maintain interest)
  
- CONCLUSION:
  * End on a high note (with valuable information)
  * Recap the main points
  * Show how the content solved the initial problem
  * Leave a positive and memorable final impression

Please generate a response in JSON format with the following structure:
{
  "summary": "A brief summary of the video's main points and goals",
  "script": {
    "title": "An engaging title that creates curiosity but that the content can exceed",
    "paragraphs": [
      "First paragraph",
      "Second paragraph",
      "etc..."
    ]
  }
}

The script should follow the structure mentioned above, but shouldn't acrtually be divided into sections, don't include the words "INTRODUCTION", "CONCLUSION" or anything like that in the script, like:
"INTRODUCTION

Paragraph 1
Paragraph 2
Paragraph 3

CONCLUSION

Paragraph 4
"

It should be a continuous script, like:
"
Paragraph 1
Paragraph 2
Paragraph 3
Paragraph 4
"

Examples of things to not do:
- "Hey there, fellow anime lovers!"
- "Hey there, movie fans!"
- "Hey there, anime lovers!"

Explanation of why not:
- This is too generic and doesn't feel natural.

The script should be well-structured, engaging, and ready for recording. Each paragraph should represent a natural pause in speech.
The title should create expectations that the content can exceed, don't exaggerate promises that won't be fulfilled.
The writing style should be ${writingStyle}, and the content should be optimized for spoken delivery, maintaining a natural and engaging rhythm.`
}
