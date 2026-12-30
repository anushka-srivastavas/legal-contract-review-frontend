import { useState } from "react";
import Upload from "./components/Upload";
import Report from "./components/Report";
import History from "./components/History";

export default function App() {
  const [tab, setTab] = useState("new"); // "new" | "history"
  const [currentReview, setCurrentReview] = useState(null);

  function handleReviewReady(review) {
    setCurrentReview(review);
  }

  function handleDecided(updatedReview) {
    setCurrentReview(updatedReview);
  }

  function handleOpenFromHistory(review) {
    setCurrentReview(review);
    setTab("new"); // reuse the same Report view to display it
  }

  function startOver() {
    setCurrentReview(null);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-violet-50">
      <nav className="border-b border-gray-200 bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <span className="font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
            Legal Contract Review & Compliance
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => { setTab("new"); startOver(); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === "new" ? "bg-violet-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              New Review
            </button>
            <button
              onClick={() => setTab("history")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === "history" ? "bg-violet-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              Past Reviews
            </button>
          </div>
        </div>
      </nav>

      {tab === "new" && (
        currentReview ? (
          <Report review={currentReview} onDecided={handleDecided} />
        ) : (
          <Upload onReviewReady={handleReviewReady} />
        )
      )}

      {tab === "history" && <History onOpenReview={handleOpenFromHistory} />}
    </div>
  );
}
