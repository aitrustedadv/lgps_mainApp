// src/api/api.js
const API_BASE = "https://ui5yjpbu5f.execute-api.ap-southeast-2.amazonaws.com/Prod"; // ✅ Updated API Gateway base URL

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

// --- Auth / User ---
export async function getCaptcha() {
  const res = await fetch(`${API_BASE}/captcha`);
  return handleResponse(res);
}

export async function signUp(data) {
  const res = await fetch(`${API_BASE}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function signIn(data) {
  const res = await fetch(`${API_BASE}/signin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function forgotPassword(data) {
  const res = await fetch(`${API_BASE}/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function resetPassword(data) {
  const res = await fetch(`${API_BASE}/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function updateProfile(data) {
  const res = await fetch(`${API_BASE}/update-profile`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${data.token}` // include token if required
    },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

// --- Quiz ---
export async function submitQuiz(data) {
  const res = await fetch(`${API_BASE}/quiz-submit`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${data.token}`
    },
    body: JSON.stringify({ answers: data.answers }),
  });
  return handleResponse(res);
}

export async function getQuiz(token) {
  const res = await fetch(`${API_BASE}/quiz-get`, {
    method: "GET",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
  });
  return handleResponse(res);
}

export async function requestRecommendation(token) {
  const res = await fetch(`${API_BASE}/recommend-request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
  });
  return handleResponse(res);
}


export async function getRecommendation(token) {
  const res = await fetch(`${API_BASE}/recommend-get`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
  });
  return handleResponse(res);
}