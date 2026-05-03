const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("token") : null;

const headers = (extra?: Record<string, string>) => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

const parseResponse = async (res: Response) => {
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text || "Request failed" };
  }
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

export const api = {
  get: async (path: string) => {
    const res = await fetch(`${API_BASE}${path}`, { headers: headers() });
    return parseResponse(res);
  },
  post: async (path: string, body: unknown) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(body),
    });
    return parseResponse(res);
  },
  put: async (path: string, body: unknown) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify(body),
    });
    return parseResponse(res);
  },
  patch: async (path: string, body?: unknown) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify(body || {}),
    });
    return parseResponse(res);
  },
  upload: async (path: string, file: File) => {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: {
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      },
      body,
    });
    return parseResponse(res);
  },
  delete: async (path: string) => {
    const res = await fetch(`${API_BASE}${path}`, { method: "DELETE", headers: headers() });
    return parseResponse(res);
  },
};
