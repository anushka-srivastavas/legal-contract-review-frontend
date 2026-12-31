import { useEffect, useState } from "react";
import { listReviews, getReview } from "../lib/api";

const BAND_COLOR = {
  Low: "text-green-600",
  Medium: "text-yellow-600",
  High: "text-orange-600",
  Critical: "text-red-600",
};

export default function History({ onOpenReview }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function loadReviews() {
    setLoading(true);
    setError(null);
    listReviews()
      .then((data) => setReviews(data.reviews))
      .catch(() =>
        setError(
          "The server is waking up (this can take up to a minute on first load) " +
          "or had a hiccup. Click retry below."
        )
      )
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadReviews();
  }, []);

  async function handleOpen(reviewId) {
    try {
      const full = await getReview(reviewId);
      onOpenReview(full);
    } catch (err) {
      setError(err.message || "Could not load that review.");
    }
  }

  if (loading) return <p className="text-center text-gray-400 mt-12">Loading past reviews...</p>;
  if (error) return (
    <div className="text-center mt-12">
      <p className="text-red-600 mb-3">{error}</p>
      <button
        onClick={loadReviews}
        className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-700"
      >
        Retry
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h2 className="text-xl font-bold text-gray-800 mb-5">Past Reviews</h2>
      {reviews.length === 0 ? (
        <p className="text-gray-400">No reviews yet — upload a contract to get started.</p>
      ) : (
        <div className="space-y-2">
          {reviews.map((r) => (
            <button
              key={r.id}
              onClick={() => handleOpen(r.id)}
              className="w-full text-left bg-white rounded-xl border border-gray-200 p-4 hover:border-violet-300 transition-colors flex items-center justify-between"
            >
              <div>
                <p className="font-medium text-gray-800">{r.filename}</p>
                <p className="text-xs text-gray-400">{new Date(r.created_at).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className={`font-semibold ${BAND_COLOR[r.risk_band] || "text-gray-600"}`}>
                  {r.risk_band} ({r.risk_score})
                </p>
                <p className="text-xs text-gray-400 capitalize">{r.status.replace("_", " ")}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
