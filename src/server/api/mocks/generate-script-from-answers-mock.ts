import { GenerateScriptResponse } from "@/server/api/use-cases/script-context/generate-script-from-answers"

export const generateScriptFromAnswersMock: GenerateScriptResponse = {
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
