import { authClient } from "@/lib/auth-client";

// Sends a request to Express with the login token attached
export async function apiFetch(path, options = {}) {
  const { data } = await authClient.token();

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${data?.token}`,
      ...options.headers,
    },
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.message || "Request failed");
  }

  return body;
}