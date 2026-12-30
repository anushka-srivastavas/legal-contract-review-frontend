import { useState, useRef } from "react";
import { reviewContract } from "../lib/api";

export default function Upload({ onReviewReady }) {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  async function handleFile(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported right now.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await reviewContract(file);
      onReviewReady(result);
    } catch (err) {
      setError(err.message || "Something went wrong while reviewing the contract.");
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  }

  return (
    <div className="max-w-2xl mx-auto mt-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
          Legal Contract Review & Compliance
        </h1>
        <p className="text-gray-500 mt-2">
          Drop a contract PDF in and get an instant risk review.
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => !loading && inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-16 text-center mx-2 sm:mx-0 cursor-pointer transition-all
          ${dragActive ? "border-violet-500 bg-violet-50" : "border-gray-300 bg-white"}
          ${loading ? "opacity-60 cursor-wait" : "hover:border-violet-400 hover:bg-violet-50/50"}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {loading ? (
          <div>
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
            <p className="text-gray-600 font-medium">AI is reviewing the contract...</p>
            <p className="text-gray-400 text-sm mt-1">This can take up to 30 seconds (10 policy checks).</p>
          </div>
        ) : (
          <div>
            <p className="text-gray-700 font-medium">Drag & drop a contract PDF here</p>
            <p className="text-gray-400 text-sm mt-1">or click to browse</p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
