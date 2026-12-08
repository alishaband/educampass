const API_BASE = import.meta.env.VITE_API_URL || "/api";

function getToken() {
  return localStorage.getItem("educompass_jwt") || "";
}

export function setToken(token) {
  if (token) localStorage.setItem("educompass_jwt", token);
  else localStorage.removeItem("educompass_jwt");
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request("/health"),

  // Schools & Reviews
  getSchools: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "All") {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return request(`/schools${query ? `?${query}` : ""}`);
  },
  getSchoolDetail: (id) => request(`/schools/${id}`),
  addReview: (id, payload) =>
    request(`/schools/${id}/reviews`, { method: "POST", body: JSON.stringify(payload) }),

  // Auth & Parent Profile
  register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),
  updateChildProfile: (payload) =>
    request("/auth/child-profile", { method: "PUT", body: JSON.stringify(payload) }),
  toggleShortlist: (schoolId) =>
    request(`/auth/shortlist/${schoolId}`, { method: "POST" }),

  // AI ML Engine
  recommendAI: (preferences) =>
    request("/ai/recommend", { method: "POST", body: JSON.stringify(preferences) }),
  chatAI: (message, preferences) =>
    request("/ai/chat", { method: "POST", body: JSON.stringify({ message, preferences }) }),

  // Common Application Form & Payment Gateway
  createPaymentOrder: (payload) =>
    request("/payments/create-order", { method: "POST", body: JSON.stringify(payload) }),
  verifyPayment: (payload) =>
    request("/payments/verify", { method: "POST", body: JSON.stringify(payload) }),
  getApplications: () => request("/applications"),
  advanceApplicationStage: (appId, payload) =>
    request(`/applications/${appId}/advance`, { method: "PATCH", body: JSON.stringify(payload) }),

  // Free Counseling
  requestCounseling: (payload) =>
    request("/counseling", { method: "POST", body: JSON.stringify(payload) }),
};
