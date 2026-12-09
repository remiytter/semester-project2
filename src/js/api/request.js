import { getSession, clearSession } from "../storage/session.js";

const apiUrl = "https://v2.api.noroff.dev";

export async function authenticatedRequest(
  path,
  { method = "GET", body, includeMeta = false } = {},
) {
  const session = getSession();

  if (!session) {
    const error = new Error("Please log in to continue.");
    error.status = 401;
    throw error;
  }

  const apiKey = import.meta.env.VITE_NOROFF_API_KEY;

  if (!apiKey) {
    console.error("Missing VITE_NOROFF_API_KEY.");
    throw new Error("This action is currently unavailable.");
  }

  const headers = {
    Authorization: `Bearer ${session.accessToken}`,
    "X-Noroff-API-Key": apiKey,
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 401) {
    clearSession();

    const error = new Error(
      "Your session could not be verified. Please log in again.",
    );
    error.status = 401;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(
      result.errors?.[0]?.message ||
        "Something went wrong. Please try again.",
    );
    error.status = response.status;
    throw error;
  }

  return includeMeta ? result : result.data;
}