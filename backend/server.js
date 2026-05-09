import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "AI Study Notes" });
});

app.post("/api/generate-study-materials", async (req, res) => {
  const { notes, subject } = req.body;

  if (!notes || notes.trim().length < 40) {
    return res.status(400).json({
      error: "Please provide longer notes."
    });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.json(localStudyGenerator(notes, subject || "General"));
  }

  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const prompt = `
You are helping a high school student study.

Subject: ${subject || "General"}

Class notes:
${notes}

Return ONLY valid JSON with this shape:
{
  "summary": "short beginner-friendly summary",
  "keyTerms": [{"term": "term", "definition": "simple definition"}],
  "flashcards": [{"question": "question", "answer": "answer"}],
  "quiz": [
    {
      "question": "question",
      "options": ["A", "B", "C", "D"],
      "answer": "correct answer text",
      "explanation": "why this answer is correct"
    }
  ],
  "studyPlan": ["step 1", "step 2", "step 3", "step 4", "step 5"],
  "source": "OpenAI"
}

Keep the tone simple enough for a motivated high school student.
Do not include markdown.
`;

    const completion = await client.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: "You create accurate, student-friendly study materials from class notes. Always return valid JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3
    });

    const text = completion.choices[0].message.content;
    const parsed = JSON.parse(text);

    res.json({
      ...parsed,
      source: `OpenAI ${MODEL}`
    });
  } catch (error) {
    console.error(error);
    res.json(localStudyGenerator(notes, subject || "General"));
  }
});

function localStudyGenerator(notes, subject) {
  const cleaned = notes.trim();
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const words = cleaned
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 4);

  const stopWords = new Set([
    "about", "after", "again", "because", "could", "every", "first", "found",
    "great", "important", "other", "their", "there", "these", "thing", "those",
    "through", "under", "using", "where", "which", "while", "would"
  ]);

  const frequency = {};
  for (const word of words) {
    if (!stopWords.has(word)) {
      frequency[word] = (frequency[word] || 0) + 1;
    }
  }

  const keyTerms = Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([term]) => ({
      term: capitalize(term),
      definition: `A key idea from the ${subject.toLowerCase()} notes. Review where this appears and explain it in your own words.`
    }));

  const summary = sentences.slice(0, Math.min(3, sentences.length)).join(" ") ||
    "These notes explain several important ideas. Review the main terms, then test yourself with flashcards and quiz questions.";

  const flashcards = keyTerms.slice(0, 6).map((item, index) => ({
    question: `What does "${item.term}" mean in these notes?`,
    answer: index < sentences.length
      ? sentences[index]
      : `Explain ${item.term} using one example from the notes.`
  }));

  const quiz = keyTerms.slice(0, 5).map((item) => ({
    question: `Which statement best explains ${item.term}?`,
    options: [
      `${item.term} is one of the main ideas from the notes.`,
      `${item.term} is unrelated to the topic.`,
      `${item.term} only appears in the title.`,
      `${item.term} is not useful for studying.`
    ],
    answer: `${item.term} is one of the main ideas from the notes.`,
    explanation: `The term appears frequently or seems central to the notes, so it is useful to review.`
  }));

  const studyPlan = [
    "Read the summary once without highlighting anything.",
    "Review the key terms and write each definition in your own words.",
    "Practice the flashcards until you can answer without looking.",
    "Take the quiz and review every missed question.",
    "Explain the topic out loud in 60 seconds as if teaching a younger student."
  ];

  return {
    summary,
    keyTerms,
    flashcards,
    quiz,
    studyPlan,
    source: "Local demo generator"
  };
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

app.listen(PORT, () => {
  console.log(`AI Study Notes backend running on http://localhost:${PORT}`);
});
