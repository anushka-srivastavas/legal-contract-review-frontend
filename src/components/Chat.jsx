import { useState, useRef, useEffect } from "react";
import { chatWithContract } from "../lib/api";

export default function Chat({ reviewId }) {
  const [messages, setMessages] = useState([]); // { role: "user"|"assistant", content, sources? }
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendQuestion(e) {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const result = await chatWithContract(reviewId, question);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: result.answer, sources: result.sources },
      ]);
    } catch (err) {
      setError(err.message || "Could not get an answer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col h-[26rem] lg:h-[calc(100vh-6.5rem)]">
      <div className="px-5 py-3 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-fuchsia-50">
        <p className="font-semibold text-gray-800">Ask about this contract</p>
        <p className="text-xs text-gray-400">Answers are grounded in the contract's actual text.</p>
      </div>

      <div className="flex-1 min-h-[16rem] overflow-y-auto px-5 py-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-gray-400">
            Try asking something like "what's the payment term?" or "when can either party terminate?"
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <div
              className={`inline-block max-w-[85%] rounded-xl px-3 py-2 text-sm text-left
                ${m.role === "user" ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-800"}`}
            >
              {m.content}
            </div>
            {m.sources?.length > 0 && (
              <p className="text-xs text-gray-400 mt-1">
                Based on clause{m.sources.length > 1 ? "s" : ""}: {m.sources.map((s) => s.clause_no).join(", ")}
              </p>
            )}
          </div>
        ))}
        {loading && <p className="text-sm text-gray-400">Thinking...</p>}
        <div ref={bottomRef} />
      </div>

      {error && <p className="px-5 text-sm text-red-600 pb-2">{error}</p>}

      <form onSubmit={sendQuestion} className="flex gap-2 border-t border-gray-100 p-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about this contract..."
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 disabled:opacity-50"
        >
          Ask
        </button>
      </form>
    </div>
  );
}
