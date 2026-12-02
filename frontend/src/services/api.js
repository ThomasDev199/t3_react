const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map((item) => item.msg).join(" ")
      : data.detail;
    throw new Error(detail || "No fue posible conectar con el servidor.");
  }
  return data;
}

export const authApi = {
  login: (credentials) => request("/api/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
  register: (details) => request("/api/auth/register", { method: "POST", body: JSON.stringify(details) }),
  me: (token) => request("/api/auth/me", { token }),
};

export const adminApi = {
  overview: (token) => request("/api/admin/overview", { token }),
  users: (token) => request("/api/admin/users", { token }),
  audit: (token) => request("/api/admin/audit", { token }),
  createUser: (token, details) => request("/api/admin/users", { token, method: "POST", body: JSON.stringify(details) }),
  updateUser: (token, userId, changes) => request(`/api/admin/users/${userId}`, { token, method: "PATCH", body: JSON.stringify(changes) }),
};

