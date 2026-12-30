import { useState } from "react";
import { decideReview } from "../lib/api";
import Chat from "./Chat";

const STATUS_STYLES = {
  compliant: { label: "Compliant", color: "bg-green-100 text-green-800 border-green-300" },
  acceptable: { label: "Acceptable", color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
  conflicting: { label: "Conflicting", color: "bg-red-100 text-red-800 border-red-300" },
  missing: { label: "Missing", color: "bg-orange-100 text-orange-800 border-orange-300" },
  silent_ok: { label: "Silent (OK)", color: "bg-gray-100 text-gray-600 border-gray-300" },
  needs_review: { label: "Needs Review", color: "bg-purple-100 text-purple-800 border-purple-300" },
  needs_lawyer_check: { label: "Needs a Lawyer's Check", color: "bg-pink-100 text-pink-800 border-pink-300" },
};

const BAND_STYLES = {
  Low: "bg-green-500",
  Medium: "bg-yellow-500",
  High: "bg-orange-500",
  Critical: "bg-red-600",
};

function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || { label: status, color: "bg-gray-100 text-gray-600 border-gray-300" };
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${style.color}`}>
      {style.label}
    </span>
  );
}

export default function Report({ review, onDecided }) {
  const { review_id, filename, clause_count, policy_results, risk, status, decided_by, decided_at, decision_notes } = review;
  const [decidedBy, setDecidedBy] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const isDecided = status === "approved" || status === "rejected";

  async function submitDecision(decision) {
    if (!decidedBy.trim()) {
      setError("Please enter your name before approving or rejecting.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const updated = await decideReview(review_id, decision, decidedBy.trim(), notes.trim() || null);
      onDecided(updated);
    } catch (err) {
      setError(err.message || "Could not save the decision.");
    } finally {
      setSubmitting(false);
    }
  }

  const policies = Object.entries(policy_results); // [ [policyId, detail], ... ]

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
        {/* LEFT: risk summary, findings, approval */}
        <div className="min-w-0">
          <div className="mb-6">
            <p className="text-sm text-gray-400">{filename} · {clause_count} clauses found</p>
            <div className="flex items-center gap-3 mt-2">
              <span className={`w-3 h-3 rounded-full ${BAND_STYLES[risk.band] || "bg-gray-400"}`} />
              <h2 className="text-2xl font-bold text-gray-800">
                Risk: {risk.band} <span className="text-gray-400 font-normal text-lg">({risk.score}/100)</span>
              </h2>
            </div>
            {risk.floor_hit && (
              <p className="text-sm text-red-600 font-medium mt-1">
                ⚠ A non-negotiable rule failed — risk band was forced up regardless of the overall score.
              </p>
            )}
          </div>

          <div className="space-y-3">
            {policies.map(([pid, detail]) => (
              <div key={pid} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-800">{pid} · {detail.clause_heading || "No matching clause"}</p>
                    {detail.page && <p className="text-xs text-gray-400">Page {detail.page}</p>}
                  </div>
                  <StatusBadge status={detail.status} />
                </div>
                {detail.quote && (
                  <p className="text-sm text-gray-600 italic mt-2 border-l-2 border-violet-200 pl-3">
                    "{detail.quote}"
                  </p>
                )}
                {detail.reasoning && (
                  <p className="text-sm text-gray-500 mt-2">{detail.reasoning}</p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-8 bg-gradient-to-br from-violet-50 to-fuchsia-50 rounded-xl border border-violet-200 p-5">
            {isDecided ? (
              <div>
                <p className="font-semibold text-gray-800">
                  {status === "approved" ? "✅ Approved" : "❌ Rejected"} by {decided_by}
                </p>
                <p className="text-xs text-gray-400 mt-1">{new Date(decided_at).toLocaleString()}</p>
                {decision_notes && <p className="text-sm text-gray-600 mt-2">{decision_notes}</p>}
              </div>
            ) : (
              <div>
                <p className="font-semibold text-gray-800 mb-3">Human sign-off required</p>
                <input
                  type="text"
                  placeholder="Your name"
                  value={decidedBy}
                  onChange={(e) => setDecidedBy(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm mb-2"
                />
                <textarea
                  placeholder="Notes (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm mb-3"
                  rows={2}
                />
                {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
                <div className="flex gap-3">
                  <button
                    disabled={submitting}
                    onClick={() => submitDecision("approved")}
                    className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    disabled={submitting}
                    onClick={() => submitDecision("rejected")}
                    className="px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: chat panel, sticky */}
        <div className="lg:sticky lg:top-6 lg:border-l lg:border-gray-200 lg:pl-6">
          <Chat reviewId={review_id} />
        </div>
      </div>
    </div>
  );
}
