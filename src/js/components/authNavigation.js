import { getSession, clearSession } from "../storage/session.js";
import { getProfile } from "../api/profiles.js";

let latestRequest = 0;

export function initAuthNavigation() {
  const session = getSession();
  const requestId = ++latestRequest;

  document.querySelectorAll("[data-guest]").forEach((element) => {
    element.hidden = Boolean(session);
  });

  document.querySelectorAll("[data-member]").forEach((element) => {
    element.hidden = !session;
  });

  const username = document.querySelector("#nav-username");
  const credits = document.querySelector("#nav-credits");
  const logoutButton = document.querySelector("#logout-button");

  if (username) {
    username.textContent = session
      ? `Signed in as ${session.name}`
      : "";
  }

  if (logoutButton) {
    logoutButton.onclick = () => {
      clearSession();
      initAuthNavigation();
      window.location.assign(import.meta.env.BASE_URL);
    };
  }

  if (!credits) {
    return;
  }

  if (!session) {
    credits.textContent = "";
    return;
  }

  credits.textContent = "Loading...";

  loadCredits(session, requestId, credits);
}

async function loadCredits(session, requestId, element) {
  try {
    const profile = await getProfile(session.name);

    // Ignore an older response if navigation was updated again.
    if (requestId !== latestRequest) {
      return;
    }

    const currentSession = getSession();

    if (
      !currentSession ||
      currentSession.accessToken !== session.accessToken
    ) {
      initAuthNavigation();
      return;
    }

    if (!Number.isFinite(profile.credits)) {
      throw new Error("The profile response did not contain a valid balance.");
    }

    element.textContent = profile.credits.toLocaleString("en-GB");
  } catch (error) {
    if (requestId !== latestRequest) {
      return;
    }

    if (error.status === 401 || !getSession()) {
      initAuthNavigation();
      return;
    }

    element.textContent = "Unavailable";
    console.error("Could not load credits:", error.message);
  }
}

// Refresh navigation if the browser restores a cached page.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    initAuthNavigation();
  }
});