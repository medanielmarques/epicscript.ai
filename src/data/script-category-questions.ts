type ScriptCategory =
  | "Storytelling"
  | "Educational"
  | "Tutorial"
  | "Review"
  | "News Commentary"
  | "Entertainment"
  | "Interview"
  | "Documentary"
  | "Vlog"
  | "Product Demo"

type ScriptCategoryQuestion = {
  category: ScriptCategory
  questions: {
    title: string
    question: string
    suggestions: string[]
  }[]
}

export const scriptCategoryQuestions: ScriptCategoryQuestion[] = [
  {
    category: "Storytelling",
    questions: [
      {
        title: "Main Theme",
        question:
          "What is the central theme or story you want to convey in your video? Please provide a brief overview of the narrative.",
        suggestions: [
          "Adventure",
          "Romance",
          "Mystery",
          "Fantasy",
          "Inspirational",
          "Historical",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the primary audience for your storytelling video? Specify the age group, interests, and any other relevant demographics.",
        suggestions: [
          "Teens",
          "Adults",
          "Families",
          "Hobbyists",
          "Professionals",
          "Students",
        ],
      },
      {
        title: "Tone and Style",
        question:
          "What tone and style are you aiming for in your story? Should it be humorous, serious, dramatic, or something else?",
        suggestions: [
          "Humorous",
          "Serious",
          "Dramatic",
          "Light-hearted",
          "Suspenseful",
          "Emotional",
        ],
      },
      {
        title: "Key Characters",
        question:
          "Who are the main characters in your story? Provide brief descriptions of their roles and personalities.",
        suggestions: [
          "Hero",
          "Villain",
          "Sidekick",
          "Mentor",
          "Antagonist",
          "Protagonist",
        ],
      },
    ],
  },
  {
    category: "Educational",
    questions: [
      {
        title: "Topic Selection",
        question:
          "What specific topic or subject will your educational video cover? Please describe the key points you intend to teach.",
        suggestions: [
          "Mathematics",
          "Science",
          "History",
          "Technology",
          "Language",
          "Art",
        ],
      },
      {
        title: "Learning Objectives",
        question:
          "What are the main learning objectives for your audience? What should viewers understand or be able to do after watching?",
        suggestions: [
          "Understand Concepts",
          "Apply Skills",
          "Critical Thinking",
          "Problem Solving",
          "Knowledge Retention",
          "Practical Application",
        ],
      },
      {
        title: "Teaching Method",
        question:
          "What teaching methods will you use in your video? Will it include lectures, demonstrations, interactive elements, etc.?",
        suggestions: [
          "Lecture",
          "Demonstration",
          "Interactive",
          "Case Study",
          "Quiz",
          "Discussion",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the intended audience for your educational content? Specify their educational level and any prerequisites.",
        suggestions: [
          "Beginners",
          "Intermediate",
          "Advanced",
          "High School",
          "College",
          "Professionals",
        ],
      },
    ],
  },
  {
    category: "Tutorial",
    questions: [
      {
        title: "Tutorial Topic",
        question:
          "What specific task or skill will your tutorial teach? Please provide a clear description of the process.",
        suggestions: [
          "Software Usage",
          "DIY Project",
          "Cooking Recipe",
          "Coding",
          "Photography",
          "Gardening",
        ],
      },
      {
        title: "Step-by-Step Details",
        question:
          "How will you structure the steps in your tutorial? Outline the main stages or milestones.",
        suggestions: [
          "Introduction",
          "Preparation",
          "Execution",
          "Tips",
          "Troubleshooting",
          "Conclusion",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the primary audience for your tutorial? Describe their skill level and any specific needs they might have.",
        suggestions: [
          "Beginners",
          "Intermediate",
          "Advanced",
          "Hobbyists",
          "Professionals",
          "Students",
        ],
      },
      {
        title: "Tools and Resources",
        question:
          "What tools or resources will viewers need to follow your tutorial? List any required materials or software.",
        suggestions: [
          "Software",
          "Materials",
          "Equipment",
          "Templates",
          "References",
          "Links",
        ],
      },
    ],
  },
  {
    category: "Review",
    questions: [
      {
        title: "Product Selection",
        question:
          "Which product or service will you be reviewing? Provide the name and a brief description.",
        suggestions: [
          "Gadgets",
          "Books",
          "Apps",
          "Movies",
          "Games",
          "Services",
        ],
      },
      {
        title: "Evaluation Criteria",
        question:
          "What criteria will you use to evaluate the product? Specify the aspects you will focus on.",
        suggestions: [
          "Performance",
          "Value",
          "Design",
          "Usability",
          "Features",
          "Support",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the intended audience for your review? Describe their interests and what they look for in reviews.",
        suggestions: [
          "Consumers",
          "Professionals",
          "Enthusiasts",
          "Beginners",
          "Experts",
          "General Public",
        ],
      },
      {
        title: "Comparison With Others",
        question:
          "Will you be comparing the product with others in the market? If so, which ones and why?",
        suggestions: [
          "Competitors",
          "Similar Products",
          "Best in Class",
          "Affordable Options",
          "High-End",
          "Feature-Rich",
        ],
      },
    ],
  },
  {
    category: "News Commentary",
    questions: [
      {
        title: "News Topic",
        question:
          "What specific news event or topic will your commentary focus on? Provide details to set the context.",
        suggestions: [
          "Politics",
          "Technology",
          "Health",
          "Entertainment",
          "Sports",
          "Economy",
        ],
      },
      {
        title: "Perspective",
        question:
          "What perspective or angle will you take in your commentary? Are you offering analysis, opinion, or criticism?",
        suggestions: [
          "Analysis",
          "Opinion",
          "Criticism",
          "Support",
          "Neutral",
          "Advocacy",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the target audience for your news commentary? Describe their interests and how they consume news.",
        suggestions: [
          "General Public",
          "Professionals",
          "Students",
          "Enthusiasts",
          "Policymakers",
          "Investors",
        ],
      },
      {
        title: "Supporting Evidence",
        question:
          "What sources or evidence will you use to support your commentary? Mention any reports, studies, or expert opinions.",
        suggestions: [
          "Reports",
          "Studies",
          "Expert Opinions",
          "Statistics",
          "Interviews",
          "Data Analysis",
        ],
      },
    ],
  },
  {
    category: "Entertainment",
    questions: [
      {
        title: "Content Type",
        question:
          "What type of entertainment content will you create? Specify if it's comedy, drama, music, etc.",
        suggestions: [
          "Comedy",
          "Drama",
          "Music",
          "Magic",
          "Dance",
          "Animation",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the primary audience for your entertainment video? Describe their preferences and age group.",
        suggestions: [
          "Teens",
          "Adults",
          "Families",
          "Kids",
          "Young Adults",
          "Seniors",
        ],
      },
      {
        title: "Format and Structure",
        question:
          "What format will your entertainment video follow? Outline the structure or key segments.",
        suggestions: [
          "Sketches",
          "Monologue",
          "Performance",
          "Gameplay",
          "Storyline",
          "Variety",
        ],
      },
      {
        title: "Unique Selling Point",
        question:
          "What makes your entertainment content unique or different from others? Highlight any special features.",
        suggestions: [
          "Original Ideas",
          "High Production",
          "Interactive",
          "Celebrity Guests",
          "Unique Style",
          "Engaging Story",
        ],
      },
    ],
  },
  {
    category: "Interview",
    questions: [
      {
        title: "Interviewee Selection",
        question:
          "Who will you be interviewing? Provide information about their background and relevance to the topic.",
        suggestions: [
          "Expert",
          "Celebrity",
          "Influencer",
          "Professional",
          "Author",
          "Entrepreneur",
        ],
      },
      {
        title: "Interview Topics",
        question:
          "What specific topics or questions will you cover during the interview? Outline key areas of discussion.",
        suggestions: [
          "Career Path",
          "Achievements",
          "Challenges",
          "Future Plans",
          "Advice",
          "Personal Stories",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the intended audience for your interview? Describe their interests and what they seek to gain.",
        suggestions: [
          "Fans",
          "Professionals",
          "Students",
          "Entrepreneurs",
          "General Public",
          "Hobbyists",
        ],
      },
      {
        title: "Interview Format",
        question:
          "What format will the interview take? Specify if it will be live, recorded, panel, or one-on-one.",
        suggestions: [
          "Live",
          "Recorded",
          "Panel",
          "One-on-One",
          "Remote",
          "In-Person",
        ],
      },
    ],
  },
  {
    category: "Documentary",
    questions: [
      {
        title: "Documentary Topic",
        question:
          "What subject or issue will your documentary explore? Provide a summary of the main focus.",
        suggestions: [
          "Environment",
          "History",
          "Culture",
          "Science",
          "Biography",
          "Social Issues",
        ],
      },
      {
        title: "Research and Sources",
        question:
          "What sources will you use for research in your documentary? Mention any interviews, archives, or studies.",
        suggestions: [
          "Interviews",
          "Archives",
          "Studies",
          "Surveys",
          "Field Research",
          "Expert Opinions",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the target audience for your documentary? Describe their interests and how they engage with content.",
        suggestions: [
          "Academics",
          "General Public",
          "Students",
          "Professionals",
          "Activists",
          "Enthusiasts",
        ],
      },
      {
        title: "Narrative Style",
        question:
          "What narrative style will you adopt for your documentary? Will it be chronological, thematic, or observational?",
        suggestions: [
          "Chronological",
          "Thematic",
          "Observational",
          "Expository",
          "Participatory",
          "Reflective",
        ],
      },
    ],
  },
  {
    category: "Vlog",
    questions: [
      {
        title: "Vlog Theme",
        question:
          "What is the main theme or focus of your vlog? Describe the primary content you'll be sharing.",
        suggestions: [
          "Daily Life",
          "Travel",
          "Fitness",
          "Food",
          "Lifestyle",
          "Hobbies",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the intended audience for your vlog? Specify their interests and age group.",
        suggestions: [
          "Teens",
          "Adults",
          "Young Adults",
          "Families",
          "Fitness Enthusiasts",
          "Foodies",
        ],
      },
      {
        title: "Vlogging Style",
        question:
          "What style will your vlog follow? Will it be casual, scripted, narrative, or documentary-style?",
        suggestions: [
          "Casual",
          "Scripted",
          "Narrative",
          "Documentary",
          "Interactive",
          "Educational",
        ],
      },
      {
        title: "Content Frequency",
        question:
          "How often will you publish new vlog content? Define your posting schedule.",
        suggestions: [
          "Daily",
          "Weekly",
          "Bi-Weekly",
          "Monthly",
          "Irregular",
          "Seasonal",
        ],
      },
    ],
  },
  {
    category: "Product Demo",
    questions: [
      {
        title: "Product Selection",
        question:
          "Which product or service will you be demonstrating? Provide the name and a brief overview.",
        suggestions: [
          "Software",
          "Gadget",
          "App",
          "Tool",
          "Service",
          "Equipment",
        ],
      },
      {
        title: "Key Features",
        question:
          "What are the key features or functionalities of the product that you will highlight in the demo?",
        suggestions: [
          "Ease of Use",
          "Performance",
          "Design",
          "Unique Features",
          "Cost-Effectiveness",
          "Integration",
        ],
      },
      {
        title: "Target Audience",
        question:
          "Who is the primary audience for your product demo? Describe their needs and expectations.",
        suggestions: [
          "Consumers",
          "Businesses",
          "Developers",
          "Students",
          "Professionals",
          "Tech Enthusiasts",
        ],
      },
      {
        title: "Demo Format",
        question:
          "What format will your product demo take? Will it be live, recorded, interactive, or step-by-step?",
        suggestions: [
          "Live",
          "Recorded",
          "Interactive",
          "Step-by-Step",
          "Webinar",
          "Tutorial",
        ],
      },
    ],
  },
]
