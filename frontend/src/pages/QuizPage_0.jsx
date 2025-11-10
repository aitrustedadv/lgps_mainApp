// src/pages/QuizPage.jsx
import React, { useState, useEffect } from "react";
import { submitQuiz, getQuiz, getRecommendation } from "../api/api";

export default function QuizPage({ onBack }) {
  const token = localStorage.getItem("token");
  const [answers, setAnswers] = useState({});
  const [message, setMessage] = useState("");
  const [submittedAt, setSubmittedAt] = useState("");
  const [unanswered, setUnanswered] = useState([]); // Tracks unanswered question IDs
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);

  const questions = [
    {
      id: "work_style",
      text: "How would you describe your work style?",
      options: [
        "creative and collaborative thinker who enjoys exploring new ideas",
        "structured and methodical, prefers clear guidelines",
        "flexible and adaptable, thrives in changing environments",
        "independent and focused, prefers to work alone"
      ],
    },
    {
      id: "problem_solving",
      text: "How do you approach problem solving?",
      options: [
        "uses both analytical and intuitive approaches to find original solutions",
        "relies mainly on data and logical reasoning",
        "prefers brainstorming and creative ideation",
        "takes a practical, trial-and-error approach"
      ],
    },
    {
      id: "social_preference",
      text: "Which best describes your social preference at work?",
      options: [
        "enjoys working with diverse teams and presenting ideas to others",
        "works best in small, focused groups",
        "prefers independent work with minimal collaboration",
        "likes mentoring and guiding others"
      ],
    },
    {
      id: "motivation",
      text: "What motivates you most?",
      options: [
        "driven by storytelling, innovation, and creating meaningful user experiences",
        "driven by recognition and career advancement",
        "driven by mastering technical skills",
        "driven by helping others and making social impact"
      ],
    },
    {
      id: "risk_taking",
      text: "How comfortable are you with taking risks?",
      options: [
        "comfortable experimenting and taking calculated risks",
        "prefer to avoid risks and stick to proven methods",
        "take risks only when necessary",
        "balance between caution and risk"
      ],
    },
    {
      id: "learning_preference",
      text: "How do you learn best?",
      options: [
        "learns best by doing and reflecting on feedback",
        "prefers structured lessons and clear instructions",
        "through observation and imitation",
        "through discussion and collaboration"
      ],
    },
    {
      id: "leadership_preference",
      text: "Which best describes your leadership preference?",
      options: [
        "prefers informal leadership roles focused on mentoring and creativity",
        "prefers formal authority and structured teams",
        "leads by example and personal effort",
        "guides through collaboration and consensus"
      ],
    },
    {
      id: "collaboration",
      text: "How do you value collaboration?",
      options: [
        "values open communication, empathy, and co-creation",
        "prefers clear roles and responsibilities",
        "works best with minimal interference from others",
        "enjoys team brainstorming and group problem-solving"
      ],
    },
    {
      id: "environment",
      text: "Which work environment suits you best?",
      options: [
        "prefers dynamic, human-centered workplaces blending art and technology",
        "structured and predictable corporate environments",
        "flexible, remote-friendly workplaces",
        "fast-paced and highly competitive workplaces"
      ],
    },
    {
      id: "interests",
      text: "Which areas most interest you? (Select all that apply)",
      options: [
        "UX design",
        "Film",
        "AI creativity",
        "Digital media",
        "Psychology",
        "Human-computer interaction",
        "Game design",
        "Virtual Reality / AR",
        "Data Science",
        "Robotics",
        "Education technology",
        "Healthcare innovation",
        "Sustainable design",
        "Entrepreneurship",
        "Marketing & Branding",
        "Writing & Storytelling",
        "Photography",
        "Music / Sound design",
        "Social impact / NGOs"
      ],
    },
  ];

  useEffect(() => {
    async function loadExisting() {
      try {
        const res = await getQuiz(token);
        const ansObj = {};
        res.answers.forEach((a, i) => {
          ansObj[questions[i].id] = a;
        });
        setAnswers(ansObj);
        setSubmittedAt(res.submitted_at);
      } catch {
        console.log("No existing quiz found");
      }
    }
    loadExisting();
  }, []);

  const handleChange = (qId, value) => {
    if (qId === "interests") {
      setAnswers((prev) => {
        const arr = prev[qId] || [];
        return arr.includes(value)
          ? { ...prev, [qId]: arr.filter((v) => v !== value) }
          : { ...prev, [qId]: [...arr, value] };
      });
    } else {
      setAnswers((prev) => ({ ...prev, [qId]: value }));
    }
    setUnanswered((prev) => prev.filter((id) => id !== qId));
  };

  const handleSubmit = async () => {
    const missing = questions
      .filter((q) => !answers[q.id] || (q.id === "interests" && answers[q.id].length === 0))
      .map((q) => q.id);

    if (missing.length > 0) {
      setUnanswered(missing);
      setMessage("❌ Please answer all questions before submitting.");
      return;
    }

    try {
      const formatted = questions.map((q) => ({
        question: q.text,
        answer: answers[q.id],
      }));
      await submitQuiz({ answers: formatted, token });
      setMessage("✅ Quiz submitted successfully!");
      setSubmittedAt(new Date().toISOString());
      setUnanswered([]);
    } catch (err) {
      setMessage("❌ " + (err.message || "Failed to submit"));
    }
  };

  const handleRecommendation = async () => {
    setLoading(true);
    setMessage("⏳ Generating personalized recommendations...");
    try {
      const res = await getRecommendation(token);
      setRecommendation(res);
      setMessage("✅ Recommendation generated successfully!");
      console.log("Recommendation response:", res);
    } catch (err) {
      setMessage("❌ Failed to generate recommendation: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-orange-700 mb-6 text-center">
          Career Interest Questionnaire 🧭
        </h1>

        {message && (
          <p className="text-center mb-4 text-sm font-semibold text-gray-700">{message}</p>
        )}

        {questions.map((q) => (
          <div key={q.id} className="mb-6">
            <p className={`font-semibold mb-2 ${unanswered.includes(q.id) ? "text-red-600" : "text-gray-800"}`}>
              {q.text}
            </p>
            <div className="flex flex-wrap gap-2">
              {q.id === "interests"
                ? q.options.map((opt) => (
                    <label
                      key={opt}
                      className="flex items-center gap-2 px-3 py-2 border rounded-lg bg-gray-100 hover:bg-gray-200 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={(answers[q.id] || []).includes(opt)}
                        onChange={() => handleChange(q.id, opt)}
                        className="accent-orange-500"
                      />
                      {opt}
                    </label>
                  ))
                : q.options.map((opt) => {
                    const selected = answers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => handleChange(q.id, opt)}
                        className={`px-4 py-2 rounded-lg border ${
                          selected
                            ? "bg-orange-500 text-white border-orange-600"
                            : "bg-gray-100 hover:bg-gray-200 border-gray-300"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
            </div>
          </div>
        ))}

        {/* Submit Quiz Button */}
        <button
          onClick={handleSubmit}
          className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2 rounded-lg w-full mt-4"
        >
          Submit Answers
        </button>

        {submittedAt && (
          <p className="text-center text-xs text-gray-500 mt-2">
            Last submitted: {new Date(submittedAt).toLocaleString()}
          </p>
        )}

        {/* Generate Recommendation Button */}
        <button
          onClick={handleRecommendation}
          disabled={!submittedAt || loading}
          className={`mt-4 font-semibold px-6 py-2 rounded-lg w-full transition ${
            submittedAt && !loading
              ? "bg-purple-600 hover:bg-purple-700 text-white"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          {loading ? "Generating..." : "Generate Career Recommendation"}
        </button>

        {/* Display Recommendation Results */}
        {recommendation && recommendation.recommendations && (
          <div className="mt-6 border-t pt-4">
            <h2 className="text-xl font-semibold text-orange-700 mb-3 text-center">
              Top Career Matches 🎯
            </h2>
            {recommendation.recommendations.map((r, i) => (
              <div
                key={i}
                className="p-3 mb-2 rounded-lg bg-orange-50 border border-orange-200"
              >
                <p className="font-semibold text-orange-800">{r.career}</p>
                <p className="text-sm text-gray-700">{r.description}</p>
                <p className="text-xs text-gray-500 mt-1">Score: {r.score}</p>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onBack}
          className="mt-6 text-blue-600 hover:underline text-sm w-full text-center"
        >
          ← Back to Main Page
        </button>
      </div>
    </div>
  );
}
