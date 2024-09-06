import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import { commentsSummary, summaryCommentIds } from "@/server/db/schema"
import { createClient } from "@supabase/supabase-js"
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { google } from "googleapis"
import OpenAI from "openai"
import { z } from "zod"

const youtube = google.youtube({
  version: "v3",
  auth: process.env.YOUTUBE_DATA_API_KEY,
})

const commentsSample = [
  "What survival challenge should I try next?",
  "Ronaldo Is Coming😂",
  "Ronaldo is coming😅",
  "Cristiano Is Coming 🔥👏",
  "this is in New Zealand, and it’s been made for tourists. also, they took one of the literal guide routes so it’s not even dangerous at all + there is even a wheelchair path through this cave to the glowing organisms",
  "Everyone is talking about how they did incredible, but what about the cameraman?",
  "ronaldo is back Mr beast🔥",
  "Wow MrBeast got a whole new crew",
  "I love seeing Mack in this team.",
  "Ronaldo is coming soon 😂",
  '<a href="https://www.youtube.com/watch?v=ndAQfTzlVjc&amp;t=1">0:01</a> oh you always do Jimmy!',
  "Cristiano Ronaldo is coming 🔥",
  "The tour guy deserved way more than 50k. Least a 100k",
  "Chandler is still on the team, you guys need to understand that maybe he just didn&#39;t wanted to spend 7 days in a cave",
  "Mr Beast vs Cristiano is ready to start",
  "The cameramen are so underrated cause they do all the things jimmy does and don’t complain",
  "Yes, caving is a once in a lifetime event or it depends on you how much do you like it. I remember one of my ojt adventure we caved for half a day early in the morning to our province. Very dangerous stalactites and stalagmites sharpness, tight/slippery/muddy path that you have to crawl/roll over, got wet expectedly, experienced drinking the caves water, witnessing hundreds of bats and the grandous crystals along the the way. After all the suffering, enduring, exploring we reached the end as well as thankful for the accomplishment and effort to ourselves and the team. Remember to always have precautions, guidelines, gear, and make yourself ready for the adventure as well as presence of mind or you will get injured/die. Be careful and be safe always.",
  "MrBeast vs Cristiano Ronaldo 🥶",
  "For anyone wondering why people are saying &quot;Cristiano Ronaldo is coming&quot;<br>Cristiano Ronaldo just made a youtube channel",
  "Ronaldo is coming 😅",
  "Hello Mr beast Lately I have seen a lot of videos in which you have been supporting many and thousands of hearts that need your great support, perhaps this message will remain among the piles, I just want to leave what you need For your support since economically we suffer from hunger every day at home, it is only mom and I. In my country there is almost no good work to help my mother economically since it is day after day that We need our daily bread and food on the table. We live in a small house covered in zinc, where the wood has been rotting for a long time. I hope to meet you one day. 😢From Nicaragua I see your video, I hope to meet you again. God bless you always.",
  "Chandler tha GOAT",
  "Cristiano Ronaldo is Cominggg❤",
  "Ronaldo is coming 😂",
  "how are you all❤",
  "Why is everyone saying Ronaldo is coming?",
  "the bots are insane",
  "Chandler is underrated.He deserves more show time",
  "If you guys don’t understand why people are saying Ronaldo is coming or Ronaldo vs mrbeast is because Ronaldo’s views and subs growth are coming close to jimmies",
  "Don&#39;t get me wrong<br>But the cameraman and the drone guys are the real heroes",
  "why is everyone saying ronaldo is coming",
  "Survive 7 days in the sahara with nothing but what you can carry in your pockets!! be one with nature/wild life !!! ( with a special guest ) example : coyote peterson",
  "Joel is literally john cena",
  "Chandler is literally a blessing in Mr. Beast Crew",
  "You still owe me a cookie mr.beast, its been 6 years",
  "Jimmy eating the money at the end is pure gold",
  "MORE CHANDLER!!!🗣️🔥🔥🔥🔥🔥🔥🔥",
  "Siuuu is on the way.😂",
  "You gotta tell me that Minecraft seed",
  "Coba mrbeast ajak dari seluruh negara setiap negara-negara perwakilan 1atau 2 orang untuk ikut tantangan tersebut.. Tapi harus benar-benar dari asal negara tersebut..",
  "$1 Jail vs $1000000 Jail",
  "Ronaldo is coming 👀",
  "MORE CHANDLER. A WHOLE CHANDLER VIDEO IS NEEDED",
  "RONALDO IS COMING TO BREAK YOUR RECORD JIMMY 😢❤",
  "we want chandler comeback!!",
  "Yo Mr beast why’d you go from an organic recipe to regular chocolate formula when you changed feastables?",
  "What  about  7  days   in  a   pool  or  abandoned  house?!PLEASE  pritty  please!",
  "Ronaldo army are you readyy 😂😂",
  "Give us more Chandler!!",
  "The cameraman’s earns our biggest respect",
]

function enumerateComments(comments: string[]) {
  return comments.map((comment, index) => `${index + 1}. ${comment}`).join(" ")
}

async function fetchComments(videoId: string) {
  const commentsResponse = await youtube.commentThreads
    .list({
      part: ["snippet"],
      videoId,
      maxResults: 50,
      order: "relevance",
    })
    .catch((error) => {
      console.error("Error fetching comments:", error)
      return []
    })

  return commentsResponse.data.items.map((item) => ({
    commentId: item.snippet.topLevelComment.id,
    comment: item.snippet.topLevelComment.snippet.textOriginal,
  }))
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
)

export const postRouter = createTRPCRouter({
  openaiapi: publicProcedure.query(async ({ ctx }) => {
    const videoId = "ROEBdWJhYto"

    const comments = await fetchComments(videoId)

    const openai = new OpenAI()
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        // { role: "system", content: "You are a helpful assistant." },
        {
          role: "user",
          content: `
          Summarize the 4 main topics on this comments, keep in mind that content creators will be the ones reading this, so adapt the text accordingly and make it as useful as possible for them. ${enumerateComments(commentsSample)}`,
        },
      ],
    })

    const [commentSummary] = await ctx.db
      .insert(commentsSummary)
      .values({
        summary: completion.choices[0].message,
        // summary: "sample summary",
        videoId,
        userId: ctx.user!.id,
      })
      .returning({ id: commentsSummary.id })

    comments.map(async (comment) => {
      await ctx.db.insert(summaryCommentIds).values({
        comment_id: comment.commentId,
        comment_summary_id: commentSummary?.id,
      })
    })

    // console.log(completion.choices[0].message)

    return "hello"
  }),
})
