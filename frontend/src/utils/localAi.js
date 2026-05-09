export function localStudyGenerator(notes, subject) {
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

  const summarySentences = sentences.slice(0, Math.min(3, sentences.length));
  const summary = summarySentences.length
    ? summarySentences.join(" ")
    : "These notes explain several important ideas. Review the main terms, then test yourself with flashcards and quiz questions.";

  const flashcards = keyTerms.slice(0, 6).map((item, index) => ({
    question: `What does "${item.term}" mean in these notes?`,
    answer: index < sentences.length
      ? sentences[index]
      : `Explain ${item.term} using one example from the notes.`
  }));

  const quiz = keyTerms.slice(0, 5).map((item, index) => ({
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
