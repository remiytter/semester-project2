const sessionKey = "studentAuctionSession";

export function saveSession(user) {
  const session = {
    accessToken: user.accessToken,
    name: user.name,
    email: user.email,
  };

  sessionStorage.setItem(sessionKey, JSON.stringify(session));
}

export function getSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey));

    if (!session?.accessToken || !session?.name) {
      return null;
    }

    return session;
  } catch {
    sessionStorage.removeItem(sessionKey);
    return null;
  }
}

export function clearSession() {
  sessionStorage.removeItem(sessionKey);
}