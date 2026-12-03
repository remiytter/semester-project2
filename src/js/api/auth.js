const authUrl = "https://v2.api.noroff.dev/auth";

export async function registerUser({ name, email, password }) {
  const response = await fetch(`${authUrl}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.errors?.[0]?.message ||
        "Could not create your account. Please try again.",
    );
  }

  return result.data;
}

export async function loginUser({ email, password }) {
  const response = await fetch(`${authUrl}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.errors?.[0]?.message ||
        "Could not log in. Please try again.",
    );
  }

  return result.data;
}