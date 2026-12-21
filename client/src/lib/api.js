import { authClient } from "@/lib/auth-client";

// Sends a request to Express with the login token attached
export async function apiFetch(path, options = {}) {
  const { data } = await authClient.token();

  const headers = {
    Authorization: `Bearer ${data?.token}`,
    ...options.headers,
  };

  // Files are sent as FormData, so the browser must set the content type itself
  const isFormData = options.body instanceof FormData;
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    ...options,
    headers,
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.message || "Request failed");
  }

  return body;
}