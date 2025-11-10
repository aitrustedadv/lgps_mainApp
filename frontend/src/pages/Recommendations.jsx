import React, { useEffect, useState } from "react";

export default function Recommendations({ email }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const res = await fetch(
          `https://YOUR_API_GATEWAY_URL/Prod/recommend-get?email=${encodeURIComponent(email)}`
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        setRecommendations(data.recommendations || []);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (email) fetchRecommendations();
  }, [email]);

  if (loading) return <p className="text-center text-gray-500 mt-10">Loading recommendations...</p>;
  if (error) return <p className="text-center text-red-500 mt-10">{error}</p>;
  if (recommendations.length === 0)
    return <p className="text-center text-gray-500 mt-10">No recommendations found.</p>;

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <h2 className="text-2xl font-bold text-center mb-6">Your Career Recommendations</h2>
      <div className="grid gap-4">
        {recommendations.map((rec, i) => (
          <div
            key={i}
            className="p-5 border rounded-2xl shadow-sm bg-white hover:shadow-md transition"
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-semibold text-gray-800">{rec.title}</h3>
              <span className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                Match: {(rec.score * 100).toFixed(1)}%
              </span>
            </div>
            <p className="text-gray-600 text-sm">{rec.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
