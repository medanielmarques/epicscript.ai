import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import { commentsSummary, summaryCommentIds } from "@/server/db/schema"
import { google } from "googleapis"
import OpenAI from "openai"

// import { Redis } from "@upstash/redis"
// import { Ratelimit } from "@upstash/ratelimit"
// import { z } from "zod"

const youtube = google.youtube({
  version: "v3",
  auth: process.env.YOUTUBE_DATA_API_KEY,
})

// Define types for comments
interface Comment {
  commentId: string
  comment: string
}

// Enumerate comments function with types
function enumerateComments(comments: string[]): string {
  return comments.map((comment, index) => `${index + 1}. ${comment}`).join(" ")
}

// Fetch comments from YouTube API
async function fetchComments(videoId: string): Promise<Comment[]> {
  try {
    const commentsResponse = await youtube.commentThreads.list({
      part: ["snippet"],
      videoId,
      maxResults: 50,
      order: "relevance",
    })

    return (
      commentsResponse.data.items?.map((item) => ({
        commentId: item.snippet?.topLevelComment?.id ?? "",
        comment: item.snippet?.topLevelComment?.snippet?.textOriginal ?? "",
      })) ?? []
    )
  } catch (error) {
    console.error("Error fetching comments:", error)
    return []
  }
}

// Main router with improved OpenAI API interaction
export const postRouter = createTRPCRouter({
  openaiapi: publicProcedure.query(async ({ ctx }) => {
    const videoId = "ROEBdWJhYto"

    // Fetch comments
    const comments = await fetchComments(videoId)

    // Initialize OpenAI client
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })

    try {
      // Create a chat completion with OpenAI
      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "user",
            content: `
            Summarize the 4 main topics on this comments, keep in mind that content creators will be the ones reading this, so adapt the text accordingly and make it as useful as possible for them. ${enumerateComments(comments.map((c) => c.comment))}`,
          },
        ],
      })

      // Insert the summary into the database
      const [commentSummary] = await ctx.db
        .insert(commentsSummary)
        .values({
          summary: completion.choices[0]?.message?.content || "",
          videoId,
          userId: ctx.user!.id,
        })
        .returning({ id: commentsSummary.id })

      // Insert comment IDs into the summaryCommentIds table
      await Promise.all(
        comments.map(async (comment) => {
          await ctx.db.insert(summaryCommentIds).values({
            comment_id: comment.commentId,
            comment_summary_id: commentSummary?.id,
          })
        }),
      )

      return { message: "Summary successfully created" }
    } catch (error) {
      console.error("Error with OpenAI API:", error)
      return { error: "Failed to create summary" }
    }
  }),
})
