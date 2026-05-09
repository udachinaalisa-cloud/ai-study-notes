import { useState } from "react";
import { BookOpen, Brain, Sparkles } from "lucide-react";
import ResultTabs from "./components/ResultTabs.jsx";
import { localStudyGenerator } from "./utils/localAi.js";

const sampleNotes = `Photosynthesis is the process plants use to convert sunlight into energy. Plants take in carbon dioxide from the air and water from the soil. Chlorophyll in the leaves captures sunlight. The process produces glucose and oxygen. Glucose is used by the plant for energy, while oxygen is released into the air. Photosynthesis is important because it supports plant growth and helps provide oxygen for living organisms.`;

export default function App() {
  const [notes, setNotes] = useState(sampleNotes);
  const [subject, setSubject] = useState("Biology");
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function generateStudyMaterials() {
    setErrorMessage("");

    if (notes.trim().length < 40) {
      setErrorMessage("Please paste longer notes so the app has enough information to study from.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/generate-study-materials", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ notes, subject })
      });

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (error) {
      // Portfolio-friendly fallback: the app still works even when backend is not running.
      const fallback = localStudyGenerator(notes, subject);
      setResult(fallback);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-icon">
          <Brain size={34} />
        </div>
        <div>
          <p className="eyebrow">AI powered Study helper</p>
          <h1>AI Study Notes</h1>
          <p className="subtitle">
            Turn class notes into summaries, flashcards, quizzes, key terms, and a study plan.
          </p>
        </div>
      </section>

      <section className="input-card">
        <div className="section-title">
          <BookOpen size={22} />
          <h2>Paste Your Notes</h2>
        </div>

        <label htmlFor="subject">Subject</label>
        <select
          id="subject"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
        >
          <option>General</option>
          <option>Biology</option>
          <option>Computer Science</option>
          <option>Economics</option>
          <option>History</option>
          <option>Math</option>
          <option>Physics</option>
        </select>

        <label htmlFor="notes">Class Notes</label>
        <textarea
          id="notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Paste class notes here..."
        />

        {errorMessage && <p className="error">{errorMessage}</p>}

        <button className="primary-button" onClick={generateStudyMaterials} disabled={isLoading}>
          <Sparkles size={18} />
          {isLoading ? "Generating..." : "Generate Study Materials"}
        </button>

        <p className="hint">
          Tip: The app uses the backend when available. If the backend is not running, it automatically uses demo mode.
        </p>
      </section>

      {result && <ResultTabs result={result} />}

      <footer>
        AI Student Notes creator
      </footer>
    </main>
  );
}
