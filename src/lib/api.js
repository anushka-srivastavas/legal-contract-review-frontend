// Single place that knows how to talk to the FastAPI backend.
// Backend must be running locally: python -m uvicorn main:app --reload
const BASE_URL = "https://legal-contract-review.onrender.com";

async function handleResponse(resp) {
  if (!resp.ok) {
    let detail = resp.statusText;
    try {
      const body = await resp.json();
      detail = body.detail || JSON.stringify(body);
    } catch (_) {
      // response wasn't JSON, fall back to statusText
    }
    throw new Error(detail);
  }
  return resp.json();
}

export async function reviewContract(file) {
  const formData = new FormData();
  formData.append("file", file);
  const resp = await fetch(`${BASE_URL}/contracts/review`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(resp);
}

export async function listReviews() {
  const resp = await fetch(`${BASE_URL}/reviews`);
  return handleResponse(resp);
}

export async function getReview(reviewId) {
  const resp = await fetch(`${BASE_URL}/reviews/${reviewId}`);
  return handleResponse(resp);
}

export async function decideReview(reviewId, decision, decidedBy, notes) {
  const resp = await fetch(`${BASE_URL}/reviews/${reviewId}/decide`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ decision, decided_by: decidedBy, notes }),
  });
  return handleResponse(resp);
}

export async function chatWithContract(reviewId, question) {
  const resp = await fetch(`${BASE_URL}/reviews/${reviewId}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  return handleResponse(resp);
}
